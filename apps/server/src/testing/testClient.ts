/**
 * A scripted client for tests: one socket.io connection as a given user, with
 * requests typed from the protocol and every pushed event kept in order until a
 * test asks for it.
 *
 * It never reconnects, so a closed connection stays closed.
 */

import { io, type Socket } from "socket.io-client";
import {
  replyEnvelopeSchema,
  type EventName,
  type EventPayload,
  type RequestName,
  type RequestPayload,
  type RequestReply,
} from "@proximity/shared/protocol";

/** How long `request` waits for a reply, and `next` for an event, unless told otherwise. */
export const TEST_WAIT_MS = 2_000;

/** One scripted connection. */
export interface TestClient {
  /** Sends a request and resolves to the server's reply. Rejects if no reply comes within `TEST_WAIT_MS`. */
  request<N extends RequestName>(
    name: N,
    payload: RequestPayload<N>,
  ): Promise<RequestReply<N>>;
  /**
   * Sends any message name with any payload, for tests of what the server
   * refuses. Resolves to the reply envelope as it arrived.
   */
  requestRaw(name: string, payload: unknown): Promise<unknown>;
  /** Sends any message name with any payload and asks for no reply. */
  sendWithoutReply(name: string, payload: unknown): void;
  /**
   * The next event of this name not yet taken, including one that arrived
   * before the call. Rejects with a message naming the event after `waitMs`.
   */
  next<N extends EventName>(name: N, waitMs?: number): Promise<EventPayload<N>>;
  /** How many events of this name have arrived so far, taken or not. */
  countReceived(name: string): number;
  /** Resolves when the server has closed this connection, with socket.io's reason. */
  closed(): Promise<string>;
  /** Closes this connection from the client's side. */
  disconnect(): void;
}

/** A connection the server refused at the handshake. */
export class HandshakeRefusedError extends Error {
  override name = "HandshakeRefusedError";
}

/**
 * Opens a connection to `url` as `userId`, and resolves once the server has
 * accepted it.
 *
 * @throws HandshakeRefusedError when the server refuses it; the message is the
 *   server's refusal code.
 */
export function connectTestClient(
  url: string,
  userId: string,
): Promise<TestClient> {
  const socket: Socket = io(url, {
    auth: { userId },
    transports: ["websocket"],
    reconnection: false,
    forceNew: true,
    autoConnect: false,
  });

  const queues = new Map<string, unknown[]>();
  const counts = new Map<string, number>();
  const waiters = new Map<string, ((payload: unknown) => void)[]>();

  socket.onAny((name: string, payload: unknown) => {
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

  async function requestRaw(name: string, payload: unknown): Promise<unknown> {
    const reply: unknown = await socket
      .timeout(TEST_WAIT_MS)
      .emitWithAck(name, payload);
    return reply;
  }

  const client: TestClient = {
    async request(name, payload) {
      const reply = replyEnvelopeSchema.parse(await requestRaw(name, payload));
      // The envelope has just been validated; the data's shape is the server's own.
      return reply as RequestReply<typeof name>;
    },
    requestRaw,
    sendWithoutReply(name, payload) {
      socket.emit(name, payload);
    },
    next(name, waitMs = TEST_WAIT_MS) {
      const queued = queues.get(name);
      if (queued !== undefined && queued.length > 0) {
        // Events are stored as they arrived; the server sends this name only with this payload.
        return Promise.resolve(queued.shift() as EventPayload<typeof name>);
      }
      return new Promise((resolve, reject) => {
        const list = waiters.get(name) ?? [];
        const waiter = (payload: unknown): void => {
          clearTimeout(timer);
          resolve(payload as EventPayload<typeof name>);
        };
        const timer = setTimeout(() => {
          const index = list.indexOf(waiter);
          if (index !== -1) {
            list.splice(index, 1);
          }
          reject(
            new Error(
              `No "${name}" event arrived within ${String(waitMs)} ms.`,
            ),
          );
        }, waitMs);
        list.push(waiter);
        waiters.set(name, list);
      });
    },
    countReceived: (name) => counts.get(name) ?? 0,
    closed: () => closed,
    disconnect() {
      socket.disconnect();
    },
  };

  return new Promise((resolve, reject) => {
    socket.once("connect", () => {
      resolve(client);
    });
    socket.once("connect_error", (error) => {
      socket.disconnect();
      reject(new HandshakeRefusedError(error.message, { cause: error }));
    });
    socket.connect();
  });
}
