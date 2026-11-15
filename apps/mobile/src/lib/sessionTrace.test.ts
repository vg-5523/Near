/**
 * DIAG(web-session): tests of the session record: loads kept in the tab's
 * storage, the socket's connects and disconnects, and each emptying of the
 * conversation with its reason.
 */

import { describe, expect, it } from "vitest";
import {
  LOADS_KEY,
  LOAD_LIMIT,
  createSessionTrace,
  emptyingOf,
  loadsWith,
  tracedSocketFactory,
  type PageStore,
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

describe("emptyingOf", () => {
  it("finds nothing emptied in the same room, from no room, or by a merge", () => {
    expect(
      emptyingOf({ roomId: "a", lines: 3 }, { roomId: "a", mergedFrom: [] }, 1),
    ).toBeNull();
    expect(
      emptyingOf(
        { roomId: null, lines: 0 },
        { roomId: "a", mergedFrom: [] },
        1,
      ),
    ).toBeNull();
    expect(
      emptyingOf(
        { roomId: "a", lines: 3 },
        { roomId: "b", mergedFrom: ["a"] },
        1,
      ),
    ).toBeNull();
  });

  it("finds a change from one room to another", () => {
    expect(
      emptyingOf({ roomId: "a", lines: 3 }, { roomId: "b", mergedFrom: [] }, 1),
    ).toEqual({
      kind: "changed",
      atMs: 1,
      fromRoomId: "a",
      toRoomId: "b",
      linesBefore: 3,
    });
  });

  it("finds a room that became none", () => {
    expect(
      emptyingOf(
        { roomId: "a", lines: 3 },
        { roomId: null, mergedFrom: [] },
        1,
      ),
    ).toEqual({ kind: "none", atMs: 1, fromRoomId: "a", linesBefore: 3 });
  });
});

describe("createSessionTrace, the conversation", () => {
  it("records the first opening as the page's load and a later one as a reopening, newest first", () => {
    let nowMs = 10;
    const trace = createSessionTrace({ now: () => nowMs, store: null });
    trace.roomPageOpened();
    trace.linesNow(4);
    nowMs = 20;
    trace.roomChanged(
      { roomId: "room-aaaaaa", lines: 4 },
      { roomId: "room-bbbbbb", mergedFrom: [] },
    );
    trace.roomPageClosed();
    expect(trace.snapshot().lines).toBeNull();
    nowMs = 30;
    trace.roomPageOpened();
    expect(trace.snapshot().emptied.map((emptying) => emptying.kind)).toEqual([
      "reopened",
      "changed",
      "pageLoaded",
    ]);
  });

  it("keeps the same snapshot when nothing changed", () => {
    const trace = createSessionTrace({ now: () => 1, store: null });
    trace.linesNow(2);
    const before = trace.snapshot();
    trace.linesNow(2);
    trace.roomChanged(
      { roomId: "a", lines: 2 },
      { roomId: "a", mergedFrom: [] },
    );
    expect(trace.snapshot()).toBe(before);
  });
});

describe("tracedSocketFactory", () => {
  it("tells the record of each connect and each disconnect with its reason", () => {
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
    let nowMs = 5;
    const trace = createSessionTrace({ now: () => nowMs, store: null });
    const made = tracedSocketFactory(() => socket, trace)("http://x", {
      userId: "u",
    });
    expect(made).toBe(socket);
    const fire = (event: string, ...args: unknown[]) => {
      for (const listener of handlers.get(event) ?? []) {
        listener(...args);
      }
    };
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
});
