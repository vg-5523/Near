/**
 * The app's one connection to the server, and the only module in the app that
 * knows socket.io.
 *
 * The root layout builds one client and hands it down. Screens and hooks see
 * the protocol's names and payloads, a connection state and outcomes, never a
 * socket. If socket.io is replaced by plain WebSockets, this module and the
 * server's transport change, and no screen does.
 *
 * Owns: the connection state, the last welcome, and how a request's reply is
 * waited for and checked.
 * Lifecycle: it connects when built and keeps trying while `reconnecting` or
 * `offline`. After `connection:replaced` it stops for good, until the app is
 * reloaded: two tabs holding the same user id would otherwise take the
 * connection from each other for ever. `close` stops it.
 * Invariants: a lost connection is a state, never a thrown error. Every
 * subscription returns its own way to stop.
 */

import { io, type Socket } from "socket.io-client";
import * as protocol from "@proximity/shared/protocol";
import {
  checkPayload,
  connectionReplaced,
  connectionWelcome,
  replyEnvelopeSchema,
  type EventDefinition,
  type EventName,
  type EventPayload,
  type RequestDefinition,
  type RequestName,
  type RequestPayload,
  type RequestReply,
} from "@proximity/shared/protocol";
import { log as rootLog } from "./log";

const log = rootLog.child({ module: "socketClient" });

/** How long a request waits for its reply. */
export const REPLY_WAIT_MS = 10_000;

/** How long without a connection before the state is `offline`. */
export const OFFLINE_AFTER_MS = 10_000;

/**
 * The state of the connection.
 *
 * `connected`: open. `reconnecting`: not open, trying, for less than
 * `OFFLINE_AFTER_MS`. `offline`: not open for longer, still trying. `replaced`:
 * this user id connected from somewhere else; not trying again.
 */
export type ConnectionState =
  "connected" | "reconnecting" | "offline" | "replaced";

/** What the client knows about its connection, as one value that changes as a whole. */
export interface ConnectionSnapshot {
  readonly state: ConnectionState;
  /** The server's time in the last `connection:welcome`, and when it arrived, in epoch milliseconds. `null` before the first. */
  readonly lastWelcome: {
    readonly serverTimeMs: number;
    readonly receivedAtMs: number;
  } | null;
}

/** The outcome of a request: the server's reply, or that none came in time. */
export type RequestOutcome<N extends RequestName> =
  | { readonly isDelivered: true; readonly reply: RequestReply<N> }
  | { readonly isDelivered: false };

/** The app's connection to the server. */
export interface SocketClient {
  /** The connection now. The same object until something in it changes. */
  snapshot(): ConnectionSnapshot;
  /** Calls `listener` whenever the snapshot changes, so a feature can act when the connection returns. Returns the way to stop. */
  subscribe(listener: () => void): () => void;
  /**
   * Sends a request and resolves to the server's reply, or to "not delivered"
   * when no reply came within `REPLY_WAIT_MS`. "Not delivered" does not mean the
   * server did not handle it: a request sent while the connection is down is
   * sent when it returns, and the server may handle it after the app has
   * stopped waiting. Never rejects.
   */
  request<N extends RequestName>(
    name: N,
    payload: RequestPayload<N>,
  ): Promise<RequestOutcome<N>>;
  /** Calls `listener` with each pushed event of this name whose payload passes its schema. Returns the way to stop. */
  on<N extends EventName>(
    name: N,
    listener: (payload: EventPayload<N>) => void,
  ): () => void;
  /** Closes the connection and stops trying. */
  close(): void;
}

const definitions: readonly unknown[] = Object.values(protocol);

function isRequestDefinition(value: unknown): value is RequestDefinition {
  return (
    typeof value === "object" &&
    value !== null &&
    "kind" in value &&
    value.kind === "request"
  );
}

function isEventDefinition(value: unknown): value is EventDefinition {
  return (
    typeof value === "object" &&
    value !== null &&
    "kind" in value &&
    value.kind === "event"
  );
}

const REQUESTS = new Map(
  definitions.filter(isRequestDefinition).map((item) => [item.name, item]),
);
const EVENTS = new Map(
  definitions.filter(isEventDefinition).map((item) => [item.name, item]),
);

/** Checks a raw reply against the request's envelope and data schema. Returns `null` when it fails. */
function checkReply(name: string, raw: unknown): unknown {
  const envelope = replyEnvelopeSchema.safeParse(raw);
  const definition = REQUESTS.get(name);
  if (!envelope.success || definition === undefined) {
    return null;
  }
  if (!envelope.data.ok) {
    return envelope.data;
  }
  const data = checkPayload(definition.data, envelope.data.data);
  return data.ok ? { ok: true, data: data.payload } : null;
}

/** Builds the client and starts connecting to `url` as `userId`. */
export function createSocketClient(options: {
  readonly url: string;
  readonly userId: string;
  readonly now: () => number;
}): SocketClient {
  const socket: Socket = io(options.url, { auth: { userId: options.userId } });
  const listeners = new Set<() => void>();
  let snapshot: ConnectionSnapshot = {
    state: "reconnecting",
    lastWelcome: null,
  };
  let offlineTimer: ReturnType<typeof setTimeout> | null = null;

  function update(change: Partial<ConnectionSnapshot>): void {
    if (snapshot.state === "replaced" && change.state !== undefined) {
      return;
    }
    snapshot = { ...snapshot, ...change };
    for (const listener of listeners) {
      listener();
    }
  }

  function stopOfflineTimer(): void {
    if (offlineTimer !== null) {
      clearTimeout(offlineTimer);
      offlineTimer = null;
    }
  }

  function startOfflineTimer(): void {
    if (offlineTimer === null) {
      offlineTimer = setTimeout(() => {
        offlineTimer = null;
        if (snapshot.state === "reconnecting") {
          update({ state: "offline" });
        }
      }, OFFLINE_AFTER_MS);
    }
  }

  socket.on("connect", () => {
    stopOfflineTimer();
    log.info("connected");
    update({ state: "connected" });
  });
  socket.on("disconnect", (reason) => {
    log.info("disconnected", { reason });
    if (snapshot.state === "connected") {
      update({ state: "reconnecting" });
    }
    startOfflineTimer();
  });
  socket.on("connect_error", (error) => {
    log.warn("connection failed", { reason: error.message });
    startOfflineTimer();
  });
  socket.on(connectionWelcome.name, (raw: unknown) => {
    const payload = checkPayload(connectionWelcome.payload, raw);
    if (payload.ok) {
      update({
        lastWelcome: {
          serverTimeMs: payload.payload.serverTimeMs,
          receivedAtMs: options.now(),
        },
      });
    }
  });
  socket.on(connectionReplaced.name, () => {
    log.warn("connection replaced by another for this user");
    stopOfflineTimer();
    update({ state: "replaced" });
    socket.disconnect();
  });
  startOfflineTimer();

  return {
    snapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    async request(name, payload) {
      if (snapshot.state === "replaced") {
        return { isDelivered: false };
      }
      try {
        const raw: unknown = await socket
          .timeout(REPLY_WAIT_MS)
          .emitWithAck(name, payload);
        const reply = checkReply(name, raw);
        if (reply === null) {
          log.error("reply failed its schema", { request: name });
          return { isDelivered: false };
        }
        // `checkReply` has just validated the reply against this request's schemas.
        return { isDelivered: true, reply: reply as RequestReply<typeof name> };
      } catch (error: unknown) {
        log.warn("no reply in time", { request: name, error });
        return { isDelivered: false };
      }
    },
    on(name, listener) {
      const definition = EVENTS.get(name);
      const handler = (raw: unknown): void => {
        const payload =
          definition === undefined
            ? null
            : checkPayload(definition.payload, raw);
        if (payload === null || !payload.ok) {
          log.error("event failed its schema", { event: name });
          return;
        }
        // The payload has just passed this event's own schema.
        listener(payload.payload as EventPayload<typeof name>);
      };
      const eventName: string = name;
      socket.on(eventName, handler);
      return () => {
        socket.off(eventName, handler);
      };
    },
    close() {
      stopOfflineTimer();
      listeners.clear();
      socket.disconnect();
    },
  };
}
