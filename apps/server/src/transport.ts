/**
 * The wrapper between socket.io and the features: connections, the handshake,
 * one connection per user id, the features' start, and the one guard around
 * every handler, hook and scheduled task.
 *
 * It is the only module on the server that knows socket.io. If socket.io is
 * replaced by plain WebSockets, this module and the app's socket client change,
 * and no feature does.
 *
 * Owns: which connection belongs to which user id, connection ids, the order
 * hooks run in, and how a request's payload, reply and failure are handled.
 * Delegates: what each request means, to the features' handlers.
 * Invariants: a user id has at most one connection, the newest. Every request
 * sent with an acknowledgement is answered exactly once, an unknown one
 * included. Nothing leaves the server that its schema does not declare: every
 * reply and every event is checked and stripped first. One user's hooks run one
 * after another, in the order of the features. A hook or task that throws is
 * logged and changes nothing else. Once closing has begun, no hook starts and
 * nothing more is scheduled.
 */

import type { Server as HttpServer } from "node:http";
import { Server as SocketServer, type Socket } from "socket.io";
import {
  HANDSHAKE_REFUSED_CODE,
  checkPayload,
  checkReply,
  connectionReplaced,
  connectionWelcome,
  findEvent,
  handshakeAuthSchema,
  type Reply,
  type UserId,
} from "@proximity/shared/protocol";
import type { Cancel, Clock, Scheduler } from "./clock.ts";
import type { ServerConfig } from "./config.ts";
import type {
  Feature,
  FeatureContext,
  FeatureFactory,
  RequestContext,
  RequestHandler,
} from "./feature.ts";
import type { Logger } from "./log.ts";
import type { Random } from "./random.ts";

/**
 * The largest message a connection may send, in bytes; a larger one closes the
 * connection. It is sized for the largest message the protocol carries, a chat
 * message's text, many times over.
 */
export const MAX_MESSAGE_BYTES = 16 * 1024;

const MAX_LOGGED_NAME_LENGTH = 64;

/**
 * How long a connection hook may run before a warning is logged. A hook that
 * never settles stalls its user's later hooks and the server's close.
 */
export const HOOK_WARN_AFTER_MS = 5_000;

interface Connection {
  readonly id: string;
  readonly userId: UserId;
  readonly socket: Socket;
  readonly log: Logger;
}

/** Makes the context a handler or hook is given, around its own logger. */
type ContextFactory = (logger: Logger) => FeatureContext;

/** The running transport, as `server.ts` controls it. */
export interface Transport {
  /** Stops every schedule, closes every connection and the socket.io server, and waits for hooks already running. */
  close(): Promise<void>;
}

/** Two features declare a handler for the same request. */
export class FeatureWiringError extends Error {
  override name = "FeatureWiringError";
}

/** A feature tried to send an event the protocol does not declare, or a payload its schema refuses. */
export class WirePayloadError extends Error {
  override name = "WirePayloadError";
}

/**
 * Sends a declared event on one socket, once its payload has passed the event's
 * schema, with undeclared keys dropped.
 *
 * @throws WirePayloadError when the event is not declared or the payload fails its schema.
 */
function emitEvent(socket: Socket, event: string, payload: unknown): void {
  const definition = findEvent(event);
  if (definition === null) {
    throw new WirePayloadError(`The protocol declares no event ${event}.`);
  }
  const checked = checkPayload(definition.payload, payload);
  if (!checked.ok) {
    throw new WirePayloadError(
      `A payload for the event ${event} fails its schema.`,
    );
  }
  socket.emit(event, checked.payload);
}

/** Runs a hook or task; one that throws is logged with `message` and goes no further. */
async function guard(
  log: Logger,
  message: string,
  run: () => unknown,
): Promise<void> {
  try {
    await run();
  } catch (error: unknown) {
    log.error(message, { error });
  }
}

/**
 * A scheduler over `base` whose tasks are guarded and logged with `taskLog()`,
 * whose cancels are kept in `cancels` for the close, and which schedules
 * nothing once closing has begun.
 */
function guardedScheduler(
  base: Scheduler,
  cancels: Set<Cancel>,
  isClosing: () => boolean,
  taskLog: () => Logger,
): Scheduler {
  return {
    every(intervalMs, task) {
      if (isClosing()) {
        return () => undefined;
      }
      const cancel = base.every(intervalMs, () =>
        guard(taskLog(), "scheduled task failed", task),
      );
      cancels.add(cancel);
      return () => {
        cancel();
        cancels.delete(cancel);
      };
    },
  };
}

/** Builds the features, attaches socket.io to `http`, and wires every handler and hook to it. */
export function attachTransport(options: {
  readonly http: HttpServer;
  readonly config: ServerConfig;
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly random: Random;
  readonly logger: Logger;
  readonly features: readonly FeatureFactory[];
}): Transport {
  const { config, clock, random } = options;
  const log = options.logger.child({ module: "transport" });
  const connections = new Map<UserId, Connection>();
  const userIds = new WeakMap<Socket, UserId>();
  const hookQueues = new Map<UserId, Promise<void>>();
  const cancels = new Set<Cancel>();
  let nextConnectionNumber = 1;
  let isClosing = false;

  const contextFor: ContextFactory = (logger) => ({
    config,
    clock,
    random,
    log: logger,
    sendToUser(userId, event, payload) {
      const connection = connections.get(userId);
      if (connection === undefined) {
        return false;
      }
      emitEvent(connection.socket, event, payload);
      return true;
    },
    isConnected: (userId) => connections.has(userId),
  });

  const features = options.features.map((factory) => {
    // The feature's name is known once its factory returns; tasks run later and log with it.
    let featureLog = options.logger.child({ module: "feature" });
    const feature = factory({
      ...contextFor(featureLog),
      scheduler: guardedScheduler(
        options.scheduler,
        cancels,
        () => isClosing,
        () => featureLog,
      ),
    });
    featureLog = options.logger.child({ feature: feature.name });
    return feature;
  });
  const hookRun: HookRun = {
    features,
    contextFor,
    scheduler: options.scheduler,
    isClosing: () => isClosing,
  };
  const handlers = indexHandlers(features);

  function queueHooks(
    hook: "onUserConnected" | "onUserDisconnected",
    connection: Connection,
  ): void {
    const { userId } = connection;
    const previous = hookQueues.get(userId) ?? Promise.resolve();
    const next = previous.then(() => runHooks(hookRun, hook, connection));
    hookQueues.set(userId, next);
    void next.then(() => {
      if (hookQueues.get(userId) === next) {
        hookQueues.delete(userId);
      }
    });
  }

  const io = new SocketServer(options.http, {
    serveClient: false,
    cors: { origin: "*" },
    maxHttpBufferSize: MAX_MESSAGE_BYTES,
  });

  io.use((socket, next) => {
    const parsed = handshakeAuthSchema.safeParse(socket.handshake.auth);
    if (!parsed.success) {
      log.warn("handshake refused", { reason: HANDSHAKE_REFUSED_CODE });
      next(new Error(HANDSHAKE_REFUSED_CODE));
      return;
    }
    userIds.set(socket, parsed.data.userId);
    next();
  });

  io.on("connection", (socket) => {
    const userId = userIds.get(socket);
    if (userId === undefined || isClosing) {
      socket.disconnect(true);
      return;
    }
    const id = `c${String(nextConnectionNumber++)}`;
    const connection: Connection = {
      id,
      userId,
      socket,
      log: log.child({ connectionId: id }),
    };
    connection.log.info("connection opened");

    const previous = connections.get(userId);
    connections.set(userId, connection);
    listenToRequests(connection, handlers, contextFor);
    socket.on("disconnect", (reason) => {
      const isCurrent = connections.get(userId) === connection;
      connection.log.info("connection closed", { reason, isCurrent });
      if (isCurrent) {
        connections.delete(userId);
        if (!isClosing) {
          queueHooks("onUserDisconnected", connection);
        }
      }
    });

    if (previous !== undefined) {
      previous.log.info("connection replaced", { by: id });
      emitEvent(previous.socket, connectionReplaced.name, {});
      previous.socket.disconnect(true);
    }
    emitEvent(socket, connectionWelcome.name, { serverTimeMs: clock.now() });
    if (previous === undefined) {
      queueHooks("onUserConnected", connection);
    }
  });

  return {
    async close() {
      isClosing = true;
      for (const cancel of cancels) {
        cancel();
      }
      cancels.clear();
      await io.close();
      await Promise.all(hookQueues.values());
    },
  };
}

/** What running one user's hooks needs. */
interface HookRun {
  readonly features: readonly Feature[];
  readonly contextFor: ContextFactory;
  readonly scheduler: Scheduler;
  readonly isClosing: () => boolean;
}

/** Runs one user's hooks of one kind, feature by feature; none starts once closing has begun. */
async function runHooks(
  run: HookRun,
  hook: "onUserConnected" | "onUserDisconnected",
  connection: Connection,
): Promise<void> {
  for (const feature of run.features) {
    const callback = feature[hook];
    if (run.isClosing()) {
      return;
    }
    if (callback !== undefined) {
      const hookLog = connection.log.child({ feature: feature.name, hook });
      const stopWarning = run.scheduler.every(HOOK_WARN_AFTER_MS, () => {
        hookLog.warn("connection hook still running", {
          afterMs: HOOK_WARN_AFTER_MS,
        });
        stopWarning();
        return Promise.resolve();
      });
      try {
        await guard(hookLog, "connection hook failed", () =>
          callback(run.contextFor(hookLog), connection.userId),
        );
      } finally {
        stopWarning();
      }
    }
  }
}

/** Validates, handles and checks the reply to one request. Never rejects. */
async function answer(
  connection: Connection,
  handler: RequestHandler,
  raw: unknown,
  contextFor: ContextFactory,
): Promise<Reply<unknown, string>> {
  const requestLog = connection.log.child({ request: handler.request.name });
  try {
    const bound = handler.accept(raw);
    if (bound === null) {
      requestLog.warn("request payload invalid");
      return { ok: false, code: "INVALID_PAYLOAD" };
    }
    const context: RequestContext = {
      ...contextFor(requestLog),
      userId: connection.userId,
    };
    const reply = checkReply(handler.request, await bound(context));
    if (reply === null) {
      requestLog.error("reply fails its schema");
      return { ok: false, code: "INTERNAL" };
    }
    return reply;
  } catch (error: unknown) {
    requestLog.error("request handler failed", { error });
    return { ok: false, code: "INTERNAL" };
  }
}

/** Sends a reply through the acknowledgement; one that cannot be sent is logged and answered `INTERNAL` instead. */
function acknowledge(
  connection: Connection,
  name: string,
  ack: (reply: unknown) => void,
  reply: Reply<unknown, string>,
): void {
  try {
    ack(reply);
  } catch (error: unknown) {
    connection.log.error("reply could not be sent", { request: name, error });
    try {
      ack({ ok: false, code: "INTERNAL" });
    } catch (secondError: unknown) {
      connection.log.error("refusal could not be sent", {
        request: name,
        error: secondError,
      });
    }
  }
}

/** The acknowledgement socket.io passes as a message's last argument, when the sender asked for one. */
function ackOf(args: readonly unknown[]): ((reply: unknown) => void) | null {
  const last = args.at(-1);
  // A function in last place can only be socket.io's acknowledgement: a payload is decoded JSON.
  return typeof last === "function" ? (last as (reply: unknown) => void) : null;
}

function listenToRequests(
  connection: Connection,
  handlers: ReadonlyMap<string, RequestHandler>,
  contextFor: ContextFactory,
): void {
  const { socket } = connection;
  for (const [name, handler] of handlers) {
    socket.on(name, (...args: unknown[]) => {
      const ack = ackOf(args);
      const raw = ack === null || args.length > 1 ? args[0] : null;
      void answer(connection, handler, raw, contextFor).then((reply) => {
        if (ack !== null) {
          acknowledge(connection, name, ack, reply);
        }
      });
    });
  }
  socket.onAny((name: unknown, ...args: unknown[]) => {
    if (typeof name === "string" && handlers.has(name)) {
      return;
    }
    const shown = String(name).slice(0, MAX_LOGGED_NAME_LENGTH);
    connection.log.warn("unknown request", { request: shown });
    const ack = ackOf(args);
    if (ack !== null) {
      acknowledge(connection, shown, ack, {
        ok: false,
        code: "UNKNOWN_REQUEST",
      });
    }
  });
}

function indexHandlers(
  features: readonly Feature[],
): ReadonlyMap<string, RequestHandler> {
  const byName = new Map<string, RequestHandler>();
  for (const feature of features) {
    for (const handler of feature.requests) {
      const { name } = handler.request;
      if (byName.has(name)) {
        throw new FeatureWiringError(
          `Two handlers answer the request ${name}; each request has one.`,
        );
      }
      byName.set(name, handler);
    }
  }
  return byName;
}
