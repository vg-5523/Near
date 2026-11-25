/**
 * A scripted client for tests: one socket.io connection as a given user, with
 * requests typed from the protocol, every reply and pushed event checked
 * against its schema and kept in order, and a barrier for asserting that
 * something did not arrive.
 *
 * It never reconnects, so a closed connection stays closed.
 */

import { io, type Socket } from "socket.io-client";
import {
  checkPayload,
  checkReply,
  findEvent,
  findRequest,
  type EventName,
  type EventPayload,
  type PayloadIn,
  type ReplyTo,
  type RequestDefinition,
  type RequestName,
  type RequestPayload,
  type RequestReply,
} from "@proximity/shared/protocol";
import { harnessSettle } from "./harnessFeature.ts";

/** How long `request` waits for a reply, and `next` for an event, unless told otherwise. */
export const TEST_WAIT_MS = 2_000;

/** One thing a client received, in the order it arrived. */
export type TranscriptEntry =
  | { readonly kind: "event"; readonly name: string; readonly payload: unknown }
  | { readonly kind: "reply"; readonly name: string; readonly reply: unknown };

/** One scripted connection. */
export interface TestClient {
  /**
   * Sends a declared request and resolves to the server's reply, checked
   * against the request's schemas. Rejects if no reply comes within
   * `TEST_WAIT_MS`, or if the reply fails its schemas.
   */
  request<N extends RequestName>(
    name: N,
    payload: RequestPayload<N>,
  ): Promise<RequestReply<N>>;
  /** As `request`, for a request a test declares itself rather than the protocol. */
  requestAs<R extends RequestDefinition>(
    request: R,
    payload: PayloadIn<R>,
  ): Promise<ReplyTo<R>>;
  /**
   * Sends any message name with any payload, for tests of what the server
   * refuses. Resolves to the reply as it arrived, unchecked.
   */
  requestRaw(name: string, payload: unknown): Promise<unknown>;
  /** Sends any message name with any payload and asks for no reply. */
  sendWithoutReply(name: string, payload: unknown): void;
  /**
   * The oldest event of this name not yet taken, checked against its schema.
   *
   * Events are kept from the moment the connection opens, so one that arrived
   * before the call is returned at once, even if newer ones of the same name
   * arrived after it. Rejects with a message naming the event if none arrives
   * within `waitMs`, or if its payload fails its schema.
   */
  next<N extends EventName>(name: N, waitMs?: number): Promise<EventPayload<N>>;
  /** Drops every event not yet taken: of this name, or of every name when none is given. */
  discard(name?: EventName): void;
  /** How many events of this name have arrived so far, taken or not. */
  countReceived(name: string): number;
  /** Everything received so far, events and replies, in the order it arrived. */
  transcript(): readonly TranscriptEntry[];
  /**
   * Resolves once everything the server sent this client before the call has
   * arrived. One connection's messages keep their order, so this is a round
   * trip of the harness's own request. On a connection that is closed, or
   * closes meanwhile, nothing more can arrive: it waits for the close and
   * resolves.
   */
  settled(): Promise<void>;
  /**
   * Resolves when this connection has closed, from either side, with socket.io's
   * reason: `"io client disconnect"` when this client closed it, `"io server
   * disconnect"` when the server closed it on purpose (as when the user
   * connected again), and `"transport close"` when the server dropped the
   * transport (as for a message over the size limit).
   */
  closed(): Promise<string>;
  /**
   * Closes this connection from the client's side, and resolves once the server
   * has seen it close and every feature's disconnect hook has run.
   *
   * It first lets everything the server has sent arrive, so a connection the
   * server has already dropped is seen to be closed. For a connection that is
   * closed by then, it returns at once and does not wait for the server's
   * hooks: none run for a connection replaced by a newer one, but some may
   * still be running for one the server closed for another reason, or one the
   * test abandoned. Rejects, naming what it waited for, if the server has not
   * finished within `TEST_WAIT_MS`.
   */
  disconnect(): Promise<void>;
  /** Closes this connection from the client's side without waiting for the server, as the harness does when it closes. */
  abandon(): void;
}

/** Where a test connection comes from: headers it sends, and the local address it connects from. */
export interface ConnectFrom {
  readonly headers?: Readonly<Record<string, string>>;
  /** A loopback address such as `127.0.0.2`, so a test can be two clients on one machine. */
  readonly localAddress?: string;
}

/** A connection the server refused at the handshake. */
export class HandshakeRefusedError extends Error {
  override name = "HandshakeRefusedError";
}

/** A connection that could not reach the server at all. */
export class ServerUnreachableError extends Error {
  override name = "ServerUnreachableError";
}

/** A reply or an event that fails its schema. */
export class WireCheckError extends Error {
  override name = "WireCheckError";
}

/** An event's payload once it has passed the schema of the event of its name. */
function checkedEvent<N extends EventName>(
  name: N,
  payload: unknown,
): EventPayload<N> {
  const definition = findEvent(name);
  const checked =
    definition === null ? null : checkPayload(definition.payload, payload);
  if (checked === null || !checked.ok) {
    throw new WireCheckError(`A "${name}" event fails its schema.`);
  }
  // The payload has just passed the schema of the event of this name.
  return checked.payload as EventPayload<N>;
}

/** The oldest queued payload of this name, or the next to arrive; rejects after `waitMs`. */
function takeEvent(
  queues: Map<string, unknown[]>,
  waiters: Map<string, ((payload: unknown) => void)[]>,
  name: string,
  waitMs: number,
): Promise<unknown> {
  const queued = queues.get(name);
  if (queued !== undefined && queued.length > 0) {
    return Promise.resolve(queued.shift());
  }
  return new Promise((resolve, reject) => {
    const list = waiters.get(name) ?? [];
    const waiter = (payload: unknown): void => {
      clearTimeout(timer);
      resolve(payload);
    };
    const timer = setTimeout(() => {
      const index = list.indexOf(waiter);
      if (index !== -1) {
        list.splice(index, 1);
      }
      reject(
        new Error(`No "${name}" event arrived within ${String(waitMs)} ms.`),
      );
    }, waitMs);
    list.push(waiter);
    waiters.set(name, list);
  });
}

/** Sends a request and resolves to its reply, which is recorded in `received` inside the acknowledgement, so in the order it arrived among events. */
function emitForReply(
  socket: Socket,
  received: TranscriptEntry[],
  name: string,
  payload: unknown,
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    socket
      .timeout(TEST_WAIT_MS)
      .emit(name, payload, (error: Error | null, reply: unknown) => {
        if (error !== null) {
          reject(error);
          return;
        }
        received.push({ kind: "reply", name, reply });
        resolve(reply);
      });
  });
}

/** Resolves as `promise` does, or rejects naming `waitingFor` after `TEST_WAIT_MS`. */
function withinTestWait(
  promise: Promise<void>,
  waitingFor: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Waited ${String(TEST_WAIT_MS)} ms for ${waitingFor}.`));
    }, TEST_WAIT_MS);
    promise.then(
      () => {
        clearTimeout(timer);
        resolve();
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      },
    );
  });
}

/**
 * Opens a connection to `url` as `userId`, and resolves once the server has
 * accepted it. `serverSawDisconnect` resolves when the server has finished with
 * this user's disconnect.
 *
 * `queueBeforeConnect`, when given, is handed the client before it connects:
 * requests it sends then are held by socket.io-client and sent as the
 * connection opens, as an app's are when it reconnects. The promise of each
 * resolves to its reply as usual. That they go before "connect" is reported
 * rests on reading socket.io-client 4.8.4; nothing here observes it.
 *
 * @throws HandshakeRefusedError when the server refuses it; the message is the
 *   server's refusal code.
 * @throws ServerUnreachableError when nothing answers at `url`.
 */
export function connectTestClient(
  url: string,
  userId: string,
  serverSawDisconnect: () => Promise<void>,
  queueBeforeConnect?: (client: TestClient) => void,
  from: ConnectFrom = {},
): Promise<TestClient> {
  const socket: Socket = io(url, {
    auth: { userId },
    transports: ["websocket"],
    reconnection: false,
    forceNew: true,
    autoConnect: false,
    ...(from.headers === undefined ? {} : { extraHeaders: from.headers }),
    ...(from.localAddress === undefined
      ? {}
      : { localAddress: from.localAddress }),
  });

  const queues = new Map<string, unknown[]>();
  const counts = new Map<string, number>();
  const waiters = new Map<string, ((payload: unknown) => void)[]>();
  const received: TranscriptEntry[] = [];

  socket.onAny((name: string, payload: unknown) => {
    received.push({ kind: "event", name, payload });
    counts.set(name, (counts.get(name) ?? 0) + 1);
    const waiting = waiters.get(name)?.shift();
    if (waiting !== undefined) {
      waiting(payload);
      return;
    }
    const queue = queues.get(name) ?? [];
    queue.push(payload);
    queues.set(name, queue);
  });

  const closed = new Promise<string>((resolve) => {
    socket.on("disconnect", (reason) => {
      resolve(reason);
    });
  });

  const requestRaw = (name: string, payload: unknown): Promise<unknown> =>
    emitForReply(socket, received, name, payload);

  /** Whether the connection is open now, read afresh on each call. */
  function isOpen(): boolean {
    return socket.connected;
  }

  async function requestAs<R extends RequestDefinition>(
    request: R,
    payload: unknown,
  ): Promise<ReplyTo<R>> {
    const reply = checkReply(request, await requestRaw(request.name, payload));
    if (reply === null) {
      throw new WireCheckError(
        `The reply to ${request.name} fails its schema.`,
      );
    }
    return reply;
  }

  const client: TestClient = {
    async request(name, payload) {
      const definition = findRequest(name);
      if (definition === null) {
        throw new WireCheckError(`The protocol declares no request ${name}.`);
      }
      // `definition` is the request declared with this name, so its reply is this name's reply.
      return (await requestAs(definition, payload)) as RequestReply<
        typeof name
      >;
    },
    requestAs,
    requestRaw,
    sendWithoutReply(name, payload) {
      socket.emit(name, payload);
    },
    async next(name, waitMs = TEST_WAIT_MS) {
      return checkedEvent(name, await takeEvent(queues, waiters, name, waitMs));
    },
    discard(name) {
      if (name === undefined) {
        queues.clear();
      } else {
        queues.delete(name);
      }
    },
    countReceived: (name) => counts.get(name) ?? 0,
    transcript: () => received,
    async settled() {
      if (!isOpen()) {
        await closed;
        return;
      }
      try {
        await requestAs(harnessSettle, {});
      } catch (error: unknown) {
        if (!isOpen()) {
          await closed;
          return;
        }
        throw error;
      }
    },
    closed: () => closed,
    async disconnect() {
      await client.settled();
      if (!isOpen()) {
        return;
      }
      const seen = serverSawDisconnect();
      socket.disconnect();
      await withinTestWait(
        seen,
        `the server to finish handling this client's disconnect and run every disconnect hook`,
      );
    },
    abandon() {
      socket.disconnect();
    },
  };

  queueBeforeConnect?.(client);
  return new Promise((resolve, reject) => {
    socket.once("connect", () => {
      resolve(client);
    });
    socket.once("connect_error", (error) => {
      socket.disconnect();
      // A transport failure carries engine.io's type; a refusal is the server's own error.
      const isUnreachable = "type" in error && error.type === "TransportError";
      reject(
        isUnreachable
          ? new ServerUnreachableError(`Could not reach ${url}.`, {
              cause: error,
            })
          : new HandshakeRefusedError(error.message, { cause: error }),
      );
    });
    socket.connect();
  });
}
