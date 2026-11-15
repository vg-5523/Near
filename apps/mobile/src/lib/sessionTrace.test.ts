/**
 * DIAG(web-session): tests of the session record: loads kept in the tab's
 * storage, the browser's navigation type, the socket's connects and
 * disconnects, and each page's conversation events: emptyings with their
 * reason, falls nothing explains, restorings, and their limit.
 */

import { describe, expect, it } from "vitest";
import {
  EVENT_LIMIT,
  LOADS_KEY,
  LOAD_LIMIT,
  createSessionTrace,
  emptyingOf,
  fallOf,
  keptCopyOf,
  loadsWith,
  tracedSocketFactory,
  type PageStore,
  type SessionTrace,
} from "./sessionTrace";
import type { ClientSocket } from "./socketClient";

function memoryStore(): PageStore & { readonly values: Map<string, string> } {
  const values = new Map<string, string>();
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

/** A socket that keeps its listeners, and fires them by event name. */
function fakeSocket(): {
  readonly socket: ClientSocket;
  readonly fire: (event: string, ...args: unknown[]) => void;
} {
  const handlers = new Map<string, ((...args: unknown[]) => void)[]>();
  const socket: ClientSocket = {
    on(event, listener) {
      handlers.set(event, [...(handlers.get(event) ?? []), listener]);
    },
    off() {
      return undefined;
    },
    emitWithAck: () => Promise.resolve(null),
    isActive: () => true,
    connect() {
      return undefined;
    },
    disconnect() {
      return undefined;
    },
  };
  return {
    socket,
    fire(event, ...args) {
      for (const listener of handlers.get(event) ?? []) {
        listener(...args);
      }
    },
  };
}

describe("loadsWith", () => {
  it("puts this load first, before those stored", () => {
    expect(loadsWith(JSON.stringify([20, 10]), 30)).toEqual([30, 20, 10]);
  });

  it("counts a stored value that is not a list of times as none", () => {
    expect(loadsWith("not json", 30)).toEqual([30]);
    expect(loadsWith(JSON.stringify({ a: 1 }), 30)).toEqual([30]);
    expect(loadsWith(JSON.stringify(["x", 5]), 30)).toEqual([30, 5]);
  });

  it("keeps no more than the limit", () => {
    const stored = JSON.stringify(
      Array.from({ length: LOAD_LIMIT }, (_, i) => i),
    );
    expect(loadsWith(stored, 99)).toHaveLength(LOAD_LIMIT);
  });
});

describe("createSessionTrace, loads", () => {
  it("sees a reload as a second load in the same tab", () => {
    const store = memoryStore();
    createSessionTrace({ now: () => 100, store });
    const second = createSessionTrace({ now: () => 200, store });
    expect(second.snapshot().loads).toEqual([200, 100]);
    expect(second.snapshot().loadsSource).toBe("kept");
    expect(store.values.get(LOADS_KEY)).toBe("[200,100]");
  });

  it("knows only this load when the storage throws", () => {
    const store: PageStore = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
    };
    const trace = createSessionTrace({ now: () => 100, store });
    expect(trace.snapshot().loads).toEqual([100]);
    expect(trace.snapshot().loadsSource).toBe("unavailable");
  });

  it("knows only this load with no storage", () => {
    const trace = createSessionTrace({ now: () => 100, store: null });
    expect(trace.snapshot().loadsSource).toBe("unavailable");
  });
});

describe("the navigation type", () => {
  it("is kept as given, and unknown when not given", () => {
    const given = createSessionTrace({
      now: () => 1,
      store: null,
      navigationType: "reload",
    });
    expect(given.snapshot().navigationType).toBe("reload");
    const notGiven = createSessionTrace({ now: () => 1, store: null });
    expect(notGiven.snapshot().navigationType).toBeNull();
  });
});

describe("emptyingOf", () => {
  it("finds nothing emptied in the same room, from no room, or by a merge", () => {
    expect(
      emptyingOf(
        "room",
        { roomId: "a", lines: 3 },
        { roomId: "a", mergedFrom: [] },
        1,
      ),
    ).toBeNull();
    expect(
      emptyingOf(
        "room",
        { roomId: null, lines: 0 },
        { roomId: "a", mergedFrom: [] },
        1,
      ),
    ).toBeNull();
    expect(
      emptyingOf(
        "room",
        { roomId: "a", lines: 3 },
        { roomId: "b", mergedFrom: ["a"] },
        1,
      ),
    ).toBeNull();
  });

  it("finds a change from one room to another, naming the page", () => {
    expect(
      emptyingOf(
        "plain",
        { roomId: "a", lines: 3 },
        { roomId: "b", mergedFrom: [] },
        1,
      ),
    ).toEqual({
      kind: "changed",
      page: "plain",
      atMs: 1,
      fromRoomId: "a",
      toRoomId: "b",
      linesBefore: 3,
    });
  });

  it("finds a room that became none", () => {
    expect(
      emptyingOf(
        "room",
        { roomId: "a", lines: 3 },
        { roomId: null, mergedFrom: [] },
        1,
      ),
    ).toEqual({
      kind: "none",
      page: "room",
      atMs: 1,
      fromRoomId: "a",
      linesBefore: 3,
    });
  });
});

describe("fallOf", () => {
  it("finds a fall of more than one line that nothing explains", () => {
    expect(fallOf("room", 5, 0, false, 9)).toEqual({
      kind: "fell",
      page: "room",
      atMs: 9,
      from: 5,
      to: 0,
    });
    expect(fallOf("room", 5, 3, false, 9)?.kind).toBe("fell");
  });

  it("finds none for one line, a rise, an unknown count or an explained fall", () => {
    expect(fallOf("room", 5, 4, false, 9)).toBeNull();
    expect(fallOf("room", 5, 7, false, 9)).toBeNull();
    expect(fallOf("room", null, 0, false, 9)).toBeNull();
    expect(fallOf("room", 5, 0, true, 9)).toBeNull();
  });
});

describe("createSessionTrace, the conversation", () => {
  it("records the first opening as the page's load and a later one as a reopening, newest first", () => {
    let nowMs = 10;
    const trace = createSessionTrace({ now: () => nowMs, store: null });
    trace.pageOpened("room", "none");
    trace.linesNow("room", 4);
    nowMs = 20;
    trace.roomChanged(
      "room",
      { roomId: "room-aaaaaa", lines: 4 },
      { roomId: "room-bbbbbb", mergedFrom: [] },
    );
    trace.pageClosed("room");
    expect(trace.snapshot().lines.room).toBeNull();
    nowMs = 30;
    trace.pageOpened("room", "none");
    expect(trace.snapshot().events.map((event) => event.kind)).toEqual([
      "reopened",
      "changed",
      "pageLoaded",
    ]);
  });

  it("keeps each page apart: the plain page opened over the room page is its own first opening", () => {
    const trace = createSessionTrace({ now: () => 1, store: null });
    trace.pageOpened("room", "none");
    trace.linesNow("room", 6);
    trace.pageOpened("plain", "none");
    trace.linesNow("plain", 0);
    expect(trace.snapshot().events).toEqual([
      { kind: "pageLoaded", page: "plain", atMs: 1, kept: "none" },
      { kind: "pageLoaded", page: "room", atMs: 1, kept: "none" },
    ]);
    expect(trace.snapshot().lines).toEqual({ room: 6, plain: 0 });
    trace.pageClosed("plain");
    expect(trace.snapshot().lines).toEqual({ room: 6, plain: null });
  });

  it("records lines that fell with no change of room seen", () => {
    const trace = createSessionTrace({ now: () => 7, store: null });
    trace.pageOpened("room", "none");
    trace.linesNow("room", 5);
    trace.linesNow("room", 0);
    expect(trace.snapshot().events[0]).toEqual({
      kind: "fell",
      page: "room",
      atMs: 7,
      from: 5,
      to: 0,
    });
  });

  it("takes a fall that a recorded emptying explains for no fall, once", () => {
    const trace = createSessionTrace({ now: () => 7, store: null });
    trace.pageOpened("room", "none");
    trace.linesNow("room", 5);
    trace.roomChanged(
      "room",
      { roomId: "a", lines: 5 },
      { roomId: "b", mergedFrom: [] },
    );
    trace.linesNow("room", 0);
    expect(trace.snapshot().events.map((event) => event.kind)).toEqual([
      "changed",
      "pageLoaded",
    ]);
    trace.linesNow("room", 4);
    trace.linesNow("room", 1);
    expect(trace.snapshot().events[0]?.kind).toBe("fell");
  });

  it("lets a change of room that left the count as it was excuse no later fall", () => {
    const trace = createSessionTrace({ now: () => 7, store: null });
    trace.linesNow("room", 5);
    trace.roomChanged(
      "room",
      { roomId: "a", lines: 5 },
      { roomId: "b", mergedFrom: [] },
    );
    trace.linesNow("room", 5);
    trace.linesNow("room", 0);
    expect(trace.snapshot().events[0]).toEqual({
      kind: "fell",
      page: "room",
      atMs: 7,
      from: 5,
      to: 0,
    });
  });

  it("excuses a fall only from the count the emptying recorded", () => {
    const trace = createSessionTrace({ now: () => 7, store: null });
    trace.linesNow("room", 7);
    trace.roomChanged(
      "room",
      { roomId: "a", lines: 5 },
      { roomId: "b", mergedFrom: [] },
    );
    trace.linesNow("room", 0);
    expect(trace.snapshot().events[0]?.kind).toBe("fell");
  });

  it("lets an emptying of another page explain no fall", () => {
    const trace = createSessionTrace({ now: () => 7, store: null });
    trace.linesNow("room", 5);
    trace.roomChanged(
      "plain",
      { roomId: "a", lines: 5 },
      { roomId: null, mergedFrom: [] },
    );
    trace.linesNow("room", 0);
    expect(trace.snapshot().events[0]?.kind).toBe("fell");
  });

  it("records a restored conversation with its lines, and no emptying for its opening", () => {
    let nowMs = 1;
    const trace = createSessionTrace({ now: () => nowMs, store: null });
    trace.pageOpened("room", "waiting");
    trace.linesNow("room", 0);
    expect(trace.snapshot().events).toEqual([]);
    nowMs = 3;
    trace.restored("room", 12);
    trace.linesNow("room", 12);
    expect(trace.snapshot().events).toEqual([
      { kind: "restored", page: "room", atMs: 3, lines: 12 },
    ]);
  });

  it("records the opening as an emptying that discarded a kept copy when none came back", () => {
    let nowMs = 1;
    const trace = createSessionTrace({ now: () => nowMs, store: null });
    trace.pageOpened("room", "waiting");
    nowMs = 4;
    trace.notRestored("room");
    expect(trace.snapshot().events).toEqual([
      { kind: "pageLoaded", page: "room", atMs: 1, kept: "discarded" },
    ]);
    trace.notRestored("room");
    expect(trace.snapshot().events).toHaveLength(1);
  });

  it("shows a kept copy as waiting until the first room state decides it", () => {
    const trace = createSessionTrace({ now: () => 1, store: null });
    trace.pageOpened("room", "waiting");
    expect(trace.snapshot().keptWaiting).toEqual(["room"]);
    trace.restored("room", 3);
    expect(trace.snapshot().keptWaiting).toEqual([]);
    trace.pageOpened("room", "waiting");
    trace.notRestored("room");
    expect(trace.snapshot().keptWaiting).toEqual([]);
    trace.pageOpened("room", "waiting");
    trace.pageClosed("room");
    expect(trace.snapshot().keptWaiting).toEqual([]);
  });

  it("records an opening whose tab held a copy it could not read", () => {
    const trace = createSessionTrace({ now: () => 2, store: null });
    trace.pageOpened("room", "blocked");
    trace.pageOpened("plain", "unparsed");
    expect(trace.snapshot().events).toEqual([
      { kind: "pageLoaded", page: "plain", atMs: 2, kept: "unparsed" },
      { kind: "pageLoaded", page: "room", atMs: 2, kept: "blocked" },
    ]);
    expect(trace.snapshot().keptWaiting).toEqual([]);
  });

  it("records no opening for a page closed before the first room state", () => {
    const trace = createSessionTrace({ now: () => 1, store: null });
    trace.pageOpened("room", "waiting");
    trace.pageClosed("room");
    trace.notRestored("room");
    expect(trace.snapshot().events).toEqual([]);
  });

  it("keeps the newest events only, to the limit", () => {
    let nowMs = 0;
    const trace = createSessionTrace({ now: () => nowMs, store: null });
    for (let i = 0; i < EVENT_LIMIT + 5; i += 1) {
      nowMs = i;
      trace.pageOpened("room", "none");
    }
    const events = trace.snapshot().events;
    expect(events).toHaveLength(EVENT_LIMIT);
    expect(events[0]?.atMs).toBe(EVENT_LIMIT + 4);
    expect(events.at(-1)?.atMs).toBe(5);
  });

  it("keeps the same snapshot when nothing changed", () => {
    const trace = createSessionTrace({ now: () => 1, store: null });
    trace.linesNow("room", 2);
    const before = trace.snapshot();
    trace.linesNow("room", 2);
    trace.roomChanged(
      "room",
      { roomId: "a", lines: 2 },
      { roomId: "a", mergedFrom: [] },
    );
    expect(trace.snapshot()).toBe(before);
  });

  it("changes and tells later subscribers when one throws", () => {
    const trace = createSessionTrace({ now: () => 1, store: null });
    let told = 0;
    trace.subscribe(() => {
      throw new Error("card broke");
    });
    trace.subscribe(() => {
      told += 1;
    });
    expect(() => {
      trace.linesNow("room", 3);
    }).not.toThrow();
    expect(told).toBe(1);
    expect(trace.snapshot().lines.room).toBe(3);
  });
});

describe("keptCopyOf", () => {
  it("tells no copy, a copy waiting, a blocked storage and a text that did not parse apart", () => {
    expect(keptCopyOf({ text: null, isFailed: false }, false)).toBe("none");
    expect(keptCopyOf({ text: "{}", isFailed: false }, true)).toBe("waiting");
    expect(keptCopyOf({ text: null, isFailed: true }, false)).toBe("blocked");
    expect(keptCopyOf({ text: "not json", isFailed: false }, false)).toBe(
      "unparsed",
    );
  });
});

describe("tracedSocketFactory", () => {
  it("tells the record of each connect and each disconnect with its reason", () => {
    const { socket, fire } = fakeSocket();
    let nowMs = 5;
    const trace = createSessionTrace({ now: () => nowMs, store: null });
    const made = tracedSocketFactory(() => socket, trace)("http://x", {
      userId: "u",
    });
    expect(made).toBe(socket);
    fire("connect");
    nowMs = 6;
    fire("disconnect", "transport close");
    nowMs = 7;
    fire("connect");
    const snapshot = trace.snapshot();
    expect(snapshot.connects).toBe(2);
    expect(snapshot.lastConnectAtMs).toBe(7);
    expect(snapshot.lastDisconnect).toEqual({
      atMs: 6,
      reason: "transport close",
    });
  });

  it("never lets a throw in the record reach the socket's emitter", () => {
    const { socket, fire } = fakeSocket();
    const broken: SessionTrace = {
      ...createSessionTrace({ now: () => 1, store: null }),
      connected() {
        throw new Error("record broke");
      },
      disconnected() {
        throw new Error("record broke");
      },
    };
    tracedSocketFactory(() => socket, broken)("http://x", { userId: "u" });
    expect(() => {
      fire("connect");
    }).not.toThrow();
    expect(() => {
      fire("disconnect", "transport close");
    }).not.toThrow();
  });
});
