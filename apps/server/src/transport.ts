/**
 * The wrapper between socket.io and the features: connections, the handshake,
 * one connection per user id, and the one guard around every handler, hook and
 * task.
 *
 * It is the only module on the server that knows socket.io. If socket.io is
 * replaced by plain WebSockets, this module and the app's socket client change,
 * and no feature does.
 *
 * Owns: which connection belongs to which user id, connection ids, and how a
 * request's payload, reply and failure are handled.
 * Delegates: what each request means, to the features' handlers.
 * Invariants: a user id has at most one connection, the newest. A reply is sent
 * at most once per request, and exactly once when the sender asked for one. A
 * hook or task that throws is logged and changes nothing else.
 */

import type { Server as HttpServer } from "node:http";
import { Server as SocketServer, type Socket } from "socket.io";
import {
  HANDSHAKE_REFUSED_CODE,
  connectionReplaced,
  connectionWelcome,
  handshakeAuthSchema,
  type Reply,
  type UserId,
} from "@proximity/shared/protocol";
import type { Cancel, Clock, Scheduler } from "./clock.ts";
import type { ServerConfig } from "./config.ts";
import type {
  Feature,
  FeatureContext,
  RequestContext,
  RequestHandler,
} from "./feature.ts";
import type { LogFields, Logger } from "./log.ts";

interface Connection {
  readonly id: string;
  readonly userId: UserId;
  readonly socket: Socket;
  readonly log: Logger;
}

/** Makes the context a handler, hook or task is given, around its own logger. */
type ContextFactory = (logger: Logger) => FeatureContext;

/** The running transport, as `server.ts` controls it. */
export interface Transport {
  /** Starts every feature's recurring tasks. */
  startTasks(): void;
  /** Stops the tasks, closes every connection and the socket.io server. */
  close(): Promise<void>;
}

/** Two features declare a handler for the same request. */
export class FeatureWiringError extends Error {
  override name = "FeatureWiringError";
}

const MAX_LOGGED_NAME_LENGTH = 64;

/** How many of a user id's characters the line recording a connection carries. */
const LOGGED_PREFIX_LENGTH = 4;

/**
 * The first characters of a user id, to tell connections apart in the log.
 * Returns `null` for an id too short for its prefix to leave most of it unsaid,
 * since the id is a secret.
 */
function loggedPrefix(userId: UserId): string | null {
  return userId.length > LOGGED_PREFIX_LENGTH * 2
    ? userId.slice(0, LOGGED_PREFIX_LENGTH)
    : null;
}

/** Attaches socket.io to `http` and wires every feature's handlers, hooks and tasks to it. */
export function attachTransport(options: {
  readonly http: HttpServer;
  readonly config: ServerConfig;
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly logger: Logger;
  readonly features: readonly Feature[];
}): Transport {
  const { config, clock, features } = options;
  const log = options.logger.child({ module: "transport" });
  const handlers = indexHandlers(features);
  const connections = new Map<UserId, Connection>();
  const userIds = new WeakMap<Socket, UserId>();
  let nextConnectionNumber = 1;
  let cancels: Cancel[] = [];

  const contextFor: ContextFactory = (logger) => ({
    config,
    clock,
    log: logger,
    sendToUser(userId, event, payload) {
      const connection = connections.get(userId);
      if (connection === undefined) {
        return false;
      }
      connection.socket.emit(event, payload);
      return true;
    },
    isConnected: (userId) => connections.has(userId),
  });

  const io = new SocketServer(options.http, {
    serveClient: false,
    cors: { origin: "*" },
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
    if (userId === undefined) {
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
    connection.log.info("connection opened", {
      userPrefix: loggedPrefix(userId),
    });

    const previous = connections.get(userId);
    connections.set(userId, connection);
    listenToRequests(connection, handlers, contextFor);
    socket.on("disconnect", (reason) => {
      const isCurrent = connections.get(userId) === connection;
      connection.log.info("connection closed", { reason, isCurrent });
      if (isCurrent) {
        connections.delete(userId);
        void runHooks(features, "onUserDisconnected", connection, contextFor);
      }
    });

    if (previous === undefined) {
      void runHooks(features, "onUserConnected", connection, contextFor);
    } else {
      previous.log.info("connection replaced", { by: id });
      previous.socket.emit(connectionReplaced.name, {});
      previous.socket.disconnect(true);
    }
    socket.emit(connectionWelcome.name, { serverTimeMs: clock.now() });
  });

  return {
    startTasks() {
      cancels = startTasks(features, options.scheduler, log, contextFor);
    },
    async close() {
      for (const cancel of cancels) {
        cancel();
      }
      cancels = [];
      await io.close();
    },
  };
}

/** Runs a hook or task; one that throws is logged with `message` and goes no further. */
async function guard(
  log: Logger,
  message: string,
  fields: LogFields,
  run: () => unknown,
): Promise<void> {
  try {
    await run();
  } catch (error: unknown) {
    log.error(message, { ...fields, error });
  }
}

async function runHooks(
  features: readonly Feature[],
  hook: "onUserConnected" | "onUserDisconnected",
  connection: Connection,
  contextFor: ContextFactory,
): Promise<void> {
  for (const feature of features) {
    const callback = feature[hook];
    if (callback !== undefined) {
      const hookLog = connection.log.child({ feature: feature.name, hook });
      await guard(hookLog, "connection hook failed", {}, () =>
        callback(contextFor(hookLog), connection.userId),
      );
    }
  }
}

function startTasks(
  features: readonly Feature[],
  scheduler: Scheduler,
  log: Logger,
  contextFor: ContextFactory,
): Cancel[] {
  return features.flatMap((feature) =>
    (feature.tasks ?? []).map((task) => {
      const taskLog = log.child({ feature: feature.name, task: task.name });
      const context = contextFor(taskLog);
      return scheduler.every(task.intervalMs, () =>
        guard(taskLog, "recurring task failed", {}, () => task.run(context)),
      );
    }),
  );
}

/** Validates, handles and answers one request. Never rejects. */
async function answer(
  connection: Connection,
  handler: RequestHandler,
  raw: unknown,
  contextFor: ContextFactory,
): Promise<Reply<unknown, string>> {
  const requestLog = connection.log.child({ request: handler.name });
  try {
    const bound = handler.accept(raw);
    if (bound === null) {
      requestLog.warn("request payload invalid");
      return { ok: false, code: "INVALID_PAYLOAD" };
    }
    const context: RequestContext = {
      ...contextFor(requestLog),
      userId: connection.userId,
      connectionId: connection.id,
    };
    return await bound(context);
  } catch (error: unknown) {
    requestLog.error("request handler failed", { error });
    return { ok: false, code: "INTERNAL" };
  }
}

function listenToRequests(
  connection: Connection,
  handlers: ReadonlyMap<string, RequestHandler>,
  contextFor: ContextFactory,
): void {
  const { socket } = connection;
  for (const handler of handlers.values()) {
    socket.on(handler.name, (...args: unknown[]) => {
      const last = args.at(-1);
      // socket.io passes the acknowledgement, when the sender asked for one, as the last argument.
      const ack =
        typeof last === "function" ? (last as (reply: unknown) => void) : null;
      const raw = ack === null || args.length > 1 ? args[0] : null;
      void answer(connection, handler, raw, contextFor).then((reply) => {
        ack?.(reply);
      });
    });
  }
  socket.onAny((name: unknown) => {
    if (typeof name !== "string" || !handlers.has(name)) {
      connection.log.warn("unknown request", {
        request: String(name).slice(0, MAX_LOGGED_NAME_LENGTH),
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
      if (byName.has(handler.name)) {
        throw new FeatureWiringError(
          `Two handlers answer the request ${handler.name}; each request has one.`,
        );
      }
      byName.set(handler.name, handler);
    }
  }
  return byName;
}
