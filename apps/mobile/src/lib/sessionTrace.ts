/**
 * DIAG(web-session): a record of why the room page's conversation went
 * empty, for the debug screen.
 *
 * It holds when this page loaded and the times of the last `LOAD_LIMIT` loads
 * in this browser tab (kept in the tab's session storage, so a reload is seen
 * as one); how often the socket has connected since this load, and its last
 * connect and disconnect with the disconnect's reason; how many lines the
 * room page's conversation holds now; and each time the conversation was
 * emptied since this load, and why. It changes nothing the app does, and
 * nothing is sent anywhere: the record stays in the page.
 *
 * The conversation is emptied where `messageLog.ts` starts it afresh: when
 * the room page opens (its log starts empty), and when the log's room changes
 * other than by a merge, which keeps only the reader's own unsent lines.
 *
 * Owns: the record, and telling subscribers of each change.
 */

import type { ClientSocket, SocketFactory } from "./socketClient";

/** How many loads are kept. */
export const LOAD_LIMIT = 10;

/** The session storage key the loads are kept under. */
export const LOADS_KEY = "proximity.diag.loads";

/** The little of a browser's session storage the record uses. */
export interface PageStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** One time the conversation was emptied, and why. */
export type Emptying =
  /** The room page opened for the first time since this load. */
  | { readonly kind: "pageLoaded"; readonly atMs: number }
  /** The room page opened again in this load, its log started afresh. */
  | { readonly kind: "reopened"; readonly atMs: number }
  /** The log's room changed from one to another, not by a merge. */
  | {
      readonly kind: "changed";
      readonly atMs: number;
      readonly fromRoomId: string;
      readonly toRoomId: string;
      readonly linesBefore: number;
    }
  /** The log's room became none. */
  | {
      readonly kind: "none";
      readonly atMs: number;
      readonly fromRoomId: string;
      readonly linesBefore: number;
    };

/** What the session storage gave for the loads. */
export type LoadsSource = "kept" | "unavailable";

/** The record as it stands. */
export interface SessionSnapshot {
  readonly loadedAtMs: number;
  /** This load and those before it in this tab, newest first. */
  readonly loads: readonly number[];
  readonly loadsSource: LoadsSource;
  readonly connects: number;
  readonly lastConnectAtMs: number | null;
  readonly lastDisconnect: {
    readonly atMs: number;
    readonly reason: string;
  } | null;
  /** The lines the room page's conversation holds; `null` while no room page is open. */
  readonly lines: number | null;
  /** Each emptying since this load, newest first. */
  readonly emptied: readonly Emptying[];
}

/** The log's room and its size before a change. */
export interface LogBefore {
  readonly roomId: string | null;
  readonly lines: number;
}

/** The log's room after a change, and the rooms merged into it. */
export interface LogAfter {
  readonly roomId: string | null;
  readonly mergedFrom: readonly string[];
}

/** The record. */
export interface SessionTrace {
  /** The record as it stands: the same object until it changes. */
  snapshot(): SessionSnapshot;
  subscribe(listener: () => void): () => void;
  connected(): void;
  disconnected(reason: string): void;
  /** The room page opened, its log empty. */
  roomPageOpened(): void;
  /** The room page closed. */
  roomPageClosed(): void;
  /** The log's room changed from `before` to `after`. */
  roomChanged(before: LogBefore, after: LogAfter): void;
  /** The conversation now holds `lines` lines. */
  linesNow(lines: number): void;
}

/**
 * How a change of the log's room emptied the conversation. Returns `null`
 * when it emptied nothing: the room is the same, the log was in no room, or
 * the new room is a merge of the old.
 */
export function emptyingOf(
  before: LogBefore,
  after: LogAfter,
  atMs: number,
): Emptying | null {
  const from = before.roomId;
  if (from === null || after.roomId === from) {
    return null;
  }
  if (after.roomId === null) {
    return {
      kind: "none",
      atMs,
      fromRoomId: from,
      linesBefore: before.lines,
    };
  }
  if (after.mergedFrom.includes(from)) {
    return null;
  }
  return {
    kind: "changed",
    atMs,
    fromRoomId: from,
    toRoomId: after.roomId,
    linesBefore: before.lines,
  };
}

/** The loads kept in `stored`, with this one at `nowMs` first; a stored value that is not a list of times counts as none. */
export function loadsWith(
  stored: string | null,
  nowMs: number,
): readonly number[] {
  let before: readonly number[] = [];
  if (stored !== null) {
    try {
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        before = parsed.filter((item): item is number => {
          return typeof item === "number";
        });
      }
    } catch {
      before = [];
    }
  }
  return [nowMs, ...before].slice(0, LOAD_LIMIT);
}

/** The loads, with this one added to the tab's store; only this one when the store cannot be read or written. */
function recordLoad(
  store: PageStore | null,
  nowMs: number,
): { readonly loads: readonly number[]; readonly source: LoadsSource } {
  if (store === null) {
    return { loads: [nowMs], source: "unavailable" };
  }
  try {
    const loads = loadsWith(store.getItem(LOADS_KEY), nowMs);
    store.setItem(LOADS_KEY, JSON.stringify(loads));
    return { loads, source: "kept" };
  } catch {
    return { loads: [nowMs], source: "unavailable" };
  }
}

/** The browser tab's session storage; `null` where there is none or it cannot be reached. */
export function browserSessionStore(): PageStore | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

/** A record started at this load, its load kept in `store`. */
export function createSessionTrace(options: {
  readonly now: () => number;
  readonly store: PageStore | null;
}): SessionTrace {
  const { now } = options;
  const loadedAtMs = now();
  const load = recordLoad(options.store, loadedAtMs);
  let snapshot: SessionSnapshot = {
    loadedAtMs,
    loads: load.loads,
    loadsSource: load.source,
    connects: 0,
    lastConnectAtMs: null,
    lastDisconnect: null,
    lines: null,
    emptied: [],
  };
  let hasOpened = false;
  const listeners = new Set<() => void>();

  function update(change: Partial<SessionSnapshot>): void {
    snapshot = { ...snapshot, ...change };
    for (const listener of listeners) {
      listener();
    }
  }

  function emptied(emptying: Emptying): void {
    update({ emptied: [emptying, ...snapshot.emptied] });
  }

  return {
    snapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    connected() {
      update({ connects: snapshot.connects + 1, lastConnectAtMs: now() });
    },
    disconnected(reason) {
      update({ lastDisconnect: { atMs: now(), reason } });
    },
    roomPageOpened() {
      const atMs = now();
      emptied(
        hasOpened ? { kind: "reopened", atMs } : { kind: "pageLoaded", atMs },
      );
      hasOpened = true;
    },
    roomPageClosed() {
      update({ lines: null });
    },
    roomChanged(before, after) {
      const emptying = emptyingOf(before, after, now());
      if (emptying !== null) {
        emptied(emptying);
      }
    },
    linesNow(lines) {
      if (lines !== snapshot.lines) {
        update({ lines });
      }
    },
  };
}

/** `makeSocket`, with each socket's connects and disconnects told to `trace`. */
export function tracedSocketFactory(
  makeSocket: SocketFactory,
  trace: SessionTrace,
): SocketFactory {
  return (url, auth): ClientSocket => {
    const socket = makeSocket(url, auth);
    socket.on("connect", () => {
      trace.connected();
    });
    socket.on("disconnect", (reason) => {
      trace.disconnected(typeof reason === "string" ? reason : String(reason));
    });
    return socket;
  };
}
