/**
 * DIAG(web-session): a record of why a page's conversation went empty, for
 * the debug screen.
 *
 * It holds when this page loaded and the times of the last `LOAD_LIMIT` loads
 * in this browser tab (kept in the tab's session storage, so a reload is seen
 * as one); the browser's own navigation type for this page (navigate, reload,
 * back_forward); how often the socket has connected since this load, and its
 * last connect and disconnect with the disconnect's reason; how many lines
 * each page's conversation holds now; and, newest first, the last
 * `EVENT_LIMIT` times a conversation was emptied, and why, fell by more than
 * one line with no emptying seen, or was restored. Each names its page: the
 * room page at `/`, or the plain page at `/plain`, which can be open over it.
 * It changes nothing the app does, and nothing is sent anywhere: the record
 * stays in the page.
 *
 * A page's log starts empty when the page opens. In the web build the tab
 * may hold a kept copy (`keptConversation.ts`), given back at the first room
 * state when it names the same room and reader: an opening with a copy
 * waiting is held until then, shown as waiting, and recorded as a restoring
 * with its lines when the copy comes back, or as an emptying, marked as
 * having discarded a kept copy, when it does not. An opening whose tab held a
 * copy that could not be read (storage blocked, or a text that does not
 * parse) is an emptying marked so. A page closed before the first room state
 * records no opening. The log is also emptied when its room changes other
 * than by a merge, which keeps only the reader's own unsent lines.
 *
 * A fall is read from the line counts a page reports: more than one line
 * down, unless an emptying of that page was recorded at that same count
 * since the count before. The page reports its count after every change of
 * room, so an emptying that left the count as it was excuses nothing later.
 * So a room left and come back to inside one render, which no change of room
 * shows, is still seen.
 *
 * A subscriber that throws is passed over, and the socket's listeners never
 * throw: they run before the client's own, which a throw would skip.
 *
 * Owns: the record, and telling subscribers of each change.
 */

import type { ClientSocket, SocketFactory } from "./socketClient";

/** How many loads are kept. */
export const LOAD_LIMIT = 10;

/** How many conversation events are kept. */
export const EVENT_LIMIT = 50;

/** The session storage key the loads are kept under. */
export const LOADS_KEY = "proximity.diag.loads";

/** The little of a browser's session storage the record uses. */
export interface PageStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** The page a conversation is on: the room page at `/`, or the plain page at `/plain`. */
export type ConversationPage = "room" | "plain";

/** The pages, in the order they are shown. */
export const CONVERSATION_PAGES: readonly ConversationPage[] = [
  "room",
  "plain",
];

/** What the tab held for a page as it opened: no copy, a copy waiting for the first room state, or one that could not be read because the storage failed or the text did not parse. */
export type KeptCopy = "none" | "waiting" | "blocked" | "unparsed";

/** What became of the tab's copy at an opening that emptied the conversation: there was none, it was for another room or reader, or it could not be read. */
export type KeptFate = "none" | "discarded" | "blocked" | "unparsed";

/** What the tab held, from its read (`isFailed` when the storage threw) and whether the text parsed as a kept log. */
export function keptCopyOf(
  read: { readonly text: string | null; readonly isFailed: boolean },
  isParsed: boolean,
): KeptCopy {
  if (read.isFailed) {
    return "blocked";
  }
  if (read.text === null) {
    return "none";
  }
  return isParsed ? "waiting" : "unparsed";
}

/** One time a conversation was emptied, and why. */
export type Emptying =
  /** The page opened for the first time since this load, its log empty, with what became of the tab's copy. */
  | {
      readonly kind: "pageLoaded";
      readonly page: ConversationPage;
      readonly atMs: number;
      readonly kept: KeptFate;
    }
  /** The page opened again in this load, its log started afresh. */
  | {
      readonly kind: "reopened";
      readonly page: ConversationPage;
      readonly atMs: number;
      readonly kept: KeptFate;
    }
  /** The log's room changed from one to another, not by a merge. */
  | {
      readonly kind: "changed";
      readonly page: ConversationPage;
      readonly atMs: number;
      readonly fromRoomId: string;
      readonly toRoomId: string;
      readonly linesBefore: number;
    }
  /** The log's room became none. */
  | {
      readonly kind: "none";
      readonly page: ConversationPage;
      readonly atMs: number;
      readonly fromRoomId: string;
      readonly linesBefore: number;
    };

/** One thing that happened to a conversation. */
export type ConversationEvent =
  | Emptying
  /** The lines fell by more than one with no emptying seen. */
  | {
      readonly kind: "fell";
      readonly page: ConversationPage;
      readonly atMs: number;
      readonly from: number;
      readonly to: number;
    }
  /** The conversation was restored with `lines` lines. */
  | {
      readonly kind: "restored";
      readonly page: ConversationPage;
      readonly atMs: number;
      readonly lines: number;
    };

/** The lines each page's conversation holds; `null` while that page is not open. */
export type PageLines = Readonly<Record<ConversationPage, number | null>>;

/** What the session storage gave for the loads. */
export type LoadsSource = "kept" | "unavailable";

/** The record as it stands. */
export interface SessionSnapshot {
  readonly loadedAtMs: number;
  /** This load and those before it in this tab, newest first. */
  readonly loads: readonly number[];
  readonly loadsSource: LoadsSource;
  /** The browser's navigation type for this page (`navigate`, `reload`, `back_forward`); `null` where it cannot be read. */
  readonly navigationType: string | null;
  readonly connects: number;
  readonly lastConnectAtMs: number | null;
  readonly lastDisconnect: {
    readonly atMs: number;
    readonly reason: string;
  } | null;
  readonly lines: PageLines;
  /** The pages whose kept copy waits for the first room state. */
  readonly keptWaiting: readonly ConversationPage[];
  /** The newest `EVENT_LIMIT` conversation events since this load, newest first. */
  readonly events: readonly ConversationEvent[];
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
  /** `page` opened, its log empty, the tab holding `kept`. */
  pageOpened(page: ConversationPage, kept: KeptCopy): void;
  /** `page` closed. */
  pageClosed(page: ConversationPage): void;
  /** The log's room on `page` changed from `before` to `after`. */
  roomChanged(page: ConversationPage, before: LogBefore, after: LogAfter): void;
  /** The conversation on `page` now holds `lines` lines; told after every change of room, too. */
  linesNow(page: ConversationPage, lines: number): void;
  /** The conversation on `page` was restored with `lines` lines. */
  restored(page: ConversationPage, lines: number): void;
  /** The kept copy waiting on `page` was discarded at the first room state. */
  notRestored(page: ConversationPage): void;
}

/**
 * How a change of the log's room on `page` emptied the conversation. Returns
 * `null` when it emptied nothing: the room is the same, the log was in no
 * room, or the new room is a merge of the old.
 */
export function emptyingOf(
  page: ConversationPage,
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
      page,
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
    page,
    atMs,
    fromRoomId: from,
    toRoomId: after.roomId,
    linesBefore: before.lines,
  };
}

/**
 * A fall of the lines on `page` from `previous` to `now` that nothing
 * explains: more than one line, from a count that was known, with no
 * emptying seen since (`isExplained`). `null` otherwise.
 */
export function fallOf(
  page: ConversationPage,
  previous: number | null,
  now: number,
  isExplained: boolean,
  atMs: number,
): ConversationEvent | null {
  if (previous === null || isExplained || previous - now <= 1) {
    return null;
  }
  return { kind: "fell", page, atMs, from: previous, to: now };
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

/** Calls `action`, passing over a throw: a diagnostic never breaks what it watches. */
function guarded(action: () => void): void {
  try {
    action();
  } catch {
    // Passed over on purpose.
  }
}

/** A record started at this load, its load kept in `store`. */
export function createSessionTrace(options: {
  readonly now: () => number;
  readonly store: PageStore | null;
  readonly navigationType?: string | null;
}): SessionTrace {
  const { now } = options;
  const loadedAtMs = now();
  const load = recordLoad(options.store, loadedAtMs);
  let snapshot: SessionSnapshot = {
    loadedAtMs,
    loads: load.loads,
    loadsSource: load.source,
    navigationType: options.navigationType ?? null,
    connects: 0,
    lastConnectAtMs: null,
    lastDisconnect: null,
    lines: { room: null, plain: null },
    keptWaiting: [],
    events: [],
  };
  const hasOpened = new Set<ConversationPage>();
  /** Openings held until the first room state decides the kept copy, by page. */
  const heldOpenings = new Map<ConversationPage, Emptying>();
  /** The count each page's conversation held at an emptying since its last count, when it held lines. */
  const explained = new Map<ConversationPage, number>();
  const listeners = new Set<() => void>();

  function update(change: Partial<SessionSnapshot>): void {
    snapshot = { ...snapshot, ...change };
    for (const listener of listeners) {
      guarded(listener);
    }
  }

  function happened(event: ConversationEvent): void {
    update({ events: [event, ...snapshot.events].slice(0, EVENT_LIMIT) });
  }

  function setLines(page: ConversationPage, lines: number | null): void {
    update({ lines: { ...snapshot.lines, [page]: lines } });
  }

  /** Ends the wait of `page`'s kept copy, giving its held opening. */
  function release(page: ConversationPage): Emptying | undefined {
    const held = heldOpenings.get(page);
    heldOpenings.delete(page);
    if (snapshot.keptWaiting.includes(page)) {
      update({
        keptWaiting: snapshot.keptWaiting.filter((other) => other !== page),
      });
    }
    return held;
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
    pageOpened(page, kept) {
      const atMs = now();
      const kind = hasOpened.has(page) ? "reopened" : "pageLoaded";
      hasOpened.add(page);
      explained.delete(page);
      release(page);
      if (kept === "waiting") {
        heldOpenings.set(page, { kind, page, atMs, kept: "discarded" });
        update({ keptWaiting: [...snapshot.keptWaiting, page] });
      } else {
        happened({ kind, page, atMs, kept });
      }
    },
    pageClosed(page) {
      release(page);
      explained.delete(page);
      setLines(page, null);
    },
    roomChanged(page, before, after) {
      const emptying = emptyingOf(page, before, after, now());
      if (emptying === null) {
        return;
      }
      happened(emptying);
      if (before.lines > 0) {
        explained.set(page, before.lines);
      }
    },
    linesNow(page, lines) {
      const previous = snapshot.lines[page];
      const isExplained = previous !== null && explained.get(page) === previous;
      explained.delete(page);
      if (lines === previous) {
        return;
      }
      const fall = fallOf(page, previous, lines, isExplained, now());
      if (fall !== null) {
        happened(fall);
      }
      setLines(page, lines);
    },
    restored(page, lines) {
      release(page);
      happened({ kind: "restored", page, atMs: now(), lines });
    },
    notRestored(page) {
      const held = release(page);
      if (held !== undefined) {
        happened(held);
      }
    },
  };
}

/** `makeSocket`, with each socket's connects and disconnects told to `trace`; a throw in `trace` never reaches the socket. */
export function tracedSocketFactory(
  makeSocket: SocketFactory,
  trace: SessionTrace,
): SocketFactory {
  return (url, auth): ClientSocket => {
    const socket = makeSocket(url, auth);
    socket.on("connect", () => {
      guarded(() => {
        trace.connected();
      });
    });
    socket.on("disconnect", (reason) => {
      guarded(() => {
        trace.disconnected(
          typeof reason === "string" ? reason : String(reason),
        );
      });
    });
    return socket;
  };
}
