/**
 * The app's one connection to the server, and the only module in the app that
 * knows socket.io.
 *
 * The root layout builds one client and hands it down. Screens and hooks see
 * the protocol's names and payloads, a connection state and outcomes, never a
 * socket. If socket.io is replaced by plain WebSockets, `socketIoFactory` and the
 * server's transport change, and no screen does.
 *
 * Owns: the connection state, the last welcome, and how a request's reply is
 * waited for and checked.
 * Lifecycle: it connects when built and keeps trying while `reconnecting` or
 * `offline`. After `connection:replaced` it stops for good, until the app is
 * reloaded: two tabs holding the same user id would otherwise take the
 * connection from each other for ever. It also stops when the server closes the
 * connection or refuses the handshake, since the socket then tries no more,
 * except for a refusal because the server is busy (`SERVER_BUSY_CODE`): then
 * the state is `busy`, and the client asks again itself, waiting as socket.io
 * waits between its own tries (`busyRetryDelayMs`), until it is let in. A try
 * that then fails for another reason, such as a server that cannot be
 * reached, turns `busy` into `reconnecting`, and later `offline`, as any drop.
 * `close` stops it and leaves no timer.
 * Invariants: a lost connection is a state, never a thrown error. Every
 * subscription returns its own way to stop. A listener or subscriber that
 * throws is logged, and the others are still told and the next event still
 * arrives.
 */

import { io } from "socket.io-client";
import {
  SERVER_BUSY_CODE,
  checkPayload,
  checkReply,
  connectionReplaced,
  connectionWelcome,
  findEvent,
  findRequest,
  type EventName,
  type EventPayload,
  type HandshakeAuth,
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
 * `OFFLINE_AFTER_MS`. `offline`: not open for longer, still trying. `busy`:
 * the server refused it for now, being full or this client connecting too
 * fast; still trying. `replaced`: this user id connected from somewhere else;
 * not trying again. `stopped`: the server closed the connection or refused it;
 * not trying again.
 */
export type ConnectionState =
  "connected" | "reconnecting" | "offline" | "busy" | "replaced" | "stopped";

/** Whether the connection is replaced or stopped: it will not connect again, so nothing can be sent. */
export function isConnectionStopped(state: ConnectionState): boolean {
  return state === "replaced" || state === "stopped";
}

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
   * when no reply came within `REPLY_WAIT_MS` or the reply failed the request's
   * schemas, as a refusal code this app does not know does. "Not delivered"
   * does not say the server did not handle it: a request sent before the
   * connection dropped may have been handled. One still waiting to be sent when
   * the time runs out is dropped and never sent later. Never rejects.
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

/** The little of a socket the client uses, so that a test can stand in for socket.io. */
export interface ClientSocket {
  on(event: string, listener: (...args: unknown[]) => void): void;
  off(event: string, listener: (...args: unknown[]) => void): void;
  /** Sends a message and resolves to its acknowledgement; rejects when none comes within `waitMs`. */
  emitWithAck(waitMs: number, name: string, payload: unknown): Promise<unknown>;
  /** Whether the socket will try to connect again by itself. */
  isActive(): boolean;
  /** Tries to connect again, after the socket has stopped trying by itself. */
  connect(): void;
  disconnect(): void;
}

/** Makes the socket for a client: connecting to `url` with `auth`, at once. */
export type SocketFactory = (url: string, auth: HandshakeAuth) => ClientSocket;

/** The real socket, over socket.io. */
export const socketIoFactory: SocketFactory = (url, auth) => {
  const socket = io(url, { auth });
  return {
    on(event, listener) {
      socket.on(event, listener);
    },
    off(event, listener) {
      socket.off(event, listener);
    },
    emitWithAck: (waitMs, name, payload) =>
      socket.timeout(waitMs).emitWithAck(name, payload),
    isActive: () => socket.active,
    connect() {
      socket.connect();
    },
    disconnect() {
      socket.disconnect();
    },
  };
};

/** The first wait before asking a busy server again, as socket.io's own `reconnectionDelay`. */
export const BUSY_RETRY_FIRST_MS = 1_000;

/** The longest wait before asking a busy server again, as socket.io's own `reconnectionDelayMax`. */
export const BUSY_RETRY_MAX_MS = 5_000;

/** How far a wait is moved either way at random, as a share of it, as socket.io's own `randomizationFactor`. */
export const BUSY_RETRY_JITTER = 0.5;

/**
 * How long to wait before the `attempt`th ask of a busy server, from 0: double
 * the last each time, from `BUSY_RETRY_FIRST_MS` up to `BUSY_RETRY_MAX_MS`,
 * moved by up to `BUSY_RETRY_JITTER` of itself either way by `draw`, a number
 * from 0 to 1, so that clients refused together do not all ask again together.
 */
export function busyRetryDelayMs(attempt: number, draw: number): number {
  const base = Math.min(
    BUSY_RETRY_FIRST_MS * 2 ** Math.min(attempt, 16),
    BUSY_RETRY_MAX_MS,
  );
  const moved = base + (draw * 2 - 1) * BUSY_RETRY_JITTER * base;
  return Math.round(Math.min(Math.max(moved, 0), BUSY_RETRY_MAX_MS));
}

/** The asks of a busy server: one waiting at a time, each wait longer than the last until the connection opens. */
interface BusyRetry {
  /** Asks again after the next wait, in place of any ask waiting. */
  schedule(): void;
  /** Drops the ask waiting, if any, and starts the waits again from the first. */
  reset(): void;
  /** Drops the ask waiting, if any. */
  cancel(): void;
}

/** Makes the asks of a busy server: `socket` connects after each wait (`busyRetryDelayMs`), unless `isStopped` by then. */
function createBusyRetry(
  drawJitter: () => number,
  socket: ClientSocket,
  isStopped: () => boolean,
): BusyRetry {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let attempts = 0;
  function cancel(): void {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }
  return {
    schedule() {
      cancel();
      const delayMs = busyRetryDelayMs(attempts, drawJitter());
      attempts += 1;
      timer = setTimeout(() => {
        timer = null;
        if (!isStopped()) {
          socket.connect();
        }
      }, delayMs);
    },
    reset() {
      cancel();
      attempts = 0;
    },
    cancel,
  };
}

/** Whether a handshake's error is the server's refusal for being busy. */
function isBusyRefusal(error: unknown): boolean {
  return error instanceof Error && error.message === SERVER_BUSY_CODE;
}

/** Sends a request on `socket` and checks its reply against the request's schemas. Never rejects. */
async function sendRequest<N extends RequestName>(
  socket: ClientSocket,
  name: N,
  payload: RequestPayload<N>,
): Promise<RequestOutcome<N>> {
  const definition = findRequest(name);
  if (definition === null) {
    return { isDelivered: false };
  }
  let raw: unknown;
  try {
    raw = await socket.emitWithAck(REPLY_WAIT_MS, name, payload);
  } catch {
    log.warn("no reply in time", { request: name });
    return { isDelivered: false };
  }
  const reply = checkReply(definition, raw);
  if (reply === null) {
    log.error("reply fails its schema", { request: name });
    return { isDelivered: false };
  }
  // `definition` is the request declared with this name, so its reply is this name's reply.
  return { isDelivered: true, reply: reply as RequestReply<N> };
}

/** Calls `listener` with each checked event of this name on `socket`; one that throws is logged. Returns the way to stop. */
function listen<N extends EventName>(
  socket: ClientSocket,
  name: N,
  listener: (payload: EventPayload<N>) => void,
): () => void {
  const definition = findEvent(name);
  const handler = (raw: unknown): void => {
    const payload =
      definition === null ? null : checkPayload(definition.payload, raw);
    if (payload === null || !payload.ok) {
      log.error("event fails its schema", { event: name });
      return;
    }
    try {
      // The payload has just passed the schema of the event of this name.
      listener(payload.payload as EventPayload<N>);
    } catch (error: unknown) {
      log.error("event listener failed", { event: name, error });
    }
  };
  socket.on(name, handler);
  return () => {
    socket.off(name, handler);
  };
}

/** Builds the client and starts connecting to `url` as `userId`. */
export function createSocketClient(options: {
  readonly url: string;
  readonly userId: string;
  readonly now: () => number;
  readonly makeSocket?: SocketFactory;
  /** A number from 0 to 1 that moves each wait before asking a busy server again; `Math.random` when not given. */
  readonly drawJitter?: () => number;
}): SocketClient {
  const makeSocket = options.makeSocket ?? socketIoFactory;
  const drawJitter = options.drawJitter ?? Math.random;
  const socket = makeSocket(options.url, { userId: options.userId });
  const listeners = new Set<() => void>();
  let snapshot: ConnectionSnapshot = {
    state: "reconnecting",
    lastWelcome: null,
  };
  let offlineTimer: ReturnType<typeof setTimeout> | null = null;
  let isClosed = false;
  const busyRetry = createBusyRetry(drawJitter, socket, isStopped);

  function isStopped(): boolean {
    return isClosed || isConnectionStopped(snapshot.state);
  }

  function update(change: Partial<ConnectionSnapshot>): void {
    if (change.state !== undefined) {
      if (isStopped()) {
        return;
      }
      if (change.state !== snapshot.state) {
        log.info("connection state changed", {
          from: snapshot.state,
          to: change.state,
        });
      }
    }
    snapshot = { ...snapshot, ...change };
    for (const listener of listeners) {
      try {
        listener();
      } catch (error: unknown) {
        log.error("connection subscriber failed", { error });
      }
    }
  }

  function stopOfflineTimer(): void {
    if (offlineTimer !== null) {
      clearTimeout(offlineTimer);
      offlineTimer = null;
    }
  }

  function startOfflineTimer(): void {
    if (offlineTimer === null && !isStopped()) {
      offlineTimer = setTimeout(() => {
        offlineTimer = null;
        if (snapshot.state === "reconnecting") {
          update({ state: "offline" });
        }
      }, OFFLINE_AFTER_MS);
    }
  }

  function stop(state: "replaced" | "stopped"): void {
    stopOfflineTimer();
    busyRetry.cancel();
    update({ state });
    socket.disconnect();
  }

  socket.on("connect", () => {
    stopOfflineTimer();
    busyRetry.reset();
    update({ state: "connected" });
  });
  socket.on("disconnect", (reason) => {
    if (isStopped()) {
      return;
    }
    if (!socket.isActive()) {
      log.warn("server closed the connection", { reason });
      stop("stopped");
      return;
    }
    if (snapshot.state === "connected") {
      update({ state: "reconnecting" });
    }
    startOfflineTimer();
  });
  socket.on("connect_error", (error) => {
    if (isStopped()) {
      return;
    }
    if (!socket.isActive()) {
      if (isBusyRefusal(error)) {
        update({ state: "busy" });
        busyRetry.schedule();
        return;
      }
      log.warn("server refused the connection");
      stop("stopped");
      return;
    }
    if (snapshot.state === "busy") {
      update({ state: "reconnecting" });
    }
    startOfflineTimer();
  });
  socket.on(connectionWelcome.name, (raw) => {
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
    stop("replaced");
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
    request(name, payload) {
      return isStopped()
        ? Promise.resolve({ isDelivered: false })
        : sendRequest(socket, name, payload);
    },
    on: (name, listener) => listen(socket, name, listener),
    close() {
      isClosed = true;
      stopOfflineTimer();
      busyRetry.cancel();
      listeners.clear();
      socket.disconnect();
      stopOfflineTimer();
    },
  };
}
