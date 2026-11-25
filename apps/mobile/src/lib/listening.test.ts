/**
 * Tests of when the phone was not listening: the stretches the connection was
 * down, noted only once it has first been connected, closed when it returns,
 * and dropped only once they end before the oldest line the log keeps.
 */

import { describe, expect, it } from "vitest";
import {
  NOT_YET_LISTENING,
  lineSentAtMs,
  listeningReducer,
  oldestLineAtMs,
  wasNotHeard,
  type Listening,
  type ListeningAction,
} from "./listening";
import type { LogEntry } from "./messageLog";
import type { ConnectionState } from "./socketClient";

function changed(state: ConnectionState, atMs: number): ListeningAction {
  return { type: "connection", state, atMs };
}

/** The record after each action in turn, from before the first connection. */
function after(...actions: readonly ListeningAction[]): Listening {
  return actions.reduce(listeningReducer, NOT_YET_LISTENING);
}

function delivered(id: string, sentAtMs: number): LogEntry {
  return {
    kind: "delivered",
    isOwn: false,
    message: {
      id,
      sentAtMs,
      roomId: "1794387600000-12",
      memberKey: "m7",
      nickname: "Warm Magpie",
      text: "hello",
      token: `t${id}`,
    },
  };
}

describe("listeningReducer, the connection", () => {
  it("notes nothing before the connection has first been connected", () => {
    const record = after(changed("reconnecting", 100), changed("offline", 200));
    expect(record.hasConnected).toBe(false);
    expect(record.stretches).toEqual([]);
  });

  it("opens a stretch when the connection drops and closes it when it returns", () => {
    const record = after(
      changed("connected", 1_000),
      changed("reconnecting", 5_000),
      changed("offline", 15_000),
      changed("connected", 40_000),
    );
    expect(record).toEqual({
      hasConnected: true,
      stretches: [{ fromMs: 5_000, toMs: 40_000 }],
    });
  });

  it("keeps a stretch open while the connection is down, whatever its state", () => {
    const record = after(
      changed("connected", 1_000),
      changed("reconnecting", 5_000),
      changed("offline", 15_000),
      changed("replaced", 20_000),
    );
    expect(record.stretches).toEqual([{ fromMs: 5_000, toMs: null }]);
  });

  it("keeps every stretch, oldest first", () => {
    const record = after(
      changed("connected", 1_000),
      changed("reconnecting", 2_000),
      changed("connected", 3_000),
      changed("offline", 7_000),
      changed("connected", 9_000),
      changed("stopped", 11_000),
    );
    expect(record.stretches).toEqual([
      { fromMs: 2_000, toMs: 3_000 },
      { fromMs: 7_000, toMs: 9_000 },
      { fromMs: 11_000, toMs: null },
    ]);
  });

  it("returns the same record when a change changes nothing", () => {
    const down = after(
      changed("connected", 1_000),
      changed("reconnecting", 2_000),
    );
    expect(listeningReducer(down, changed("offline", 12_000))).toBe(down);
    const up = after(changed("connected", 1_000));
    expect(listeningReducer(up, changed("connected", 5_000))).toBe(up);
  });
});

describe("listeningReducer, the lines kept", () => {
  const record = after(
    changed("connected", 1_000),
    changed("reconnecting", 10_000),
    changed("connected", 20_000),
    changed("reconnecting", 50_000),
    changed("connected", 60_000),
    changed("offline", 90_000),
  );

  it("drops a stretch that ends before the oldest line kept, and only that", () => {
    const kept = listeningReducer(record, {
      type: "linesKept",
      oldestAtMs: 30_000,
    });
    expect(kept.stretches).toEqual([
      { fromMs: 50_000, toMs: 60_000 },
      { fromMs: 90_000, toMs: null },
    ]);
  });

  it("keeps a stretch that ends as the oldest line was sent, or after it", () => {
    const atEnd = listeningReducer(record, {
      type: "linesKept",
      oldestAtMs: 20_000,
    });
    expect(atEnd).toBe(record);
    const inside = listeningReducer(record, {
      type: "linesKept",
      oldestAtMs: 15_000,
    });
    expect(inside).toBe(record);
  });

  it("never drops a stretch that is still open", () => {
    const kept = listeningReducer(record, {
      type: "linesKept",
      oldestAtMs: 1_000_000,
    });
    expect(kept.stretches).toEqual([{ fromMs: 90_000, toMs: null }]);
  });

  it("drops nothing while the log keeps no line with a time", () => {
    expect(
      listeningReducer(record, { type: "linesKept", oldestAtMs: null }),
    ).toBe(record);
  });
});

describe("lineSentAtMs", () => {
  it("is a delivered message's time, and none for a marker or the reader's line not yet delivered", () => {
    expect(lineSentAtMs(delivered("1-2", 7_000))).toBe(7_000);
    expect(
      lineSentAtMs({ kind: "pending", token: "a", text: "hi", roomId: "1-9" }),
    ).toBeNull();
    expect(
      lineSentAtMs({ kind: "sent", token: "a", text: "hi", roomId: "1-9" }),
    ).toBeNull();
    expect(
      lineSentAtMs({
        kind: "notDelivered",
        token: "a",
        text: "hi",
        roomId: "1-9",
      }),
    ).toBeNull();
    expect(
      lineSentAtMs({
        kind: "refused",
        token: "a",
        text: "hi",
        code: "EMPTY",
        roomId: "1-9",
      }),
    ).toBeNull();
    expect(
      lineSentAtMs({
        kind: "marker",
        key: "merged:1-9",
        marker: { code: "joinedOlder", isRenamed: false },
      }),
    ).toBeNull();
  });
});

describe("oldestLineAtMs", () => {
  it("is the earliest delivered message's time, whatever the order", () => {
    expect(
      oldestLineAtMs([
        { kind: "pending", token: "a", text: "hi", roomId: "1-9" },
        delivered("1-2", 7_000),
        delivered("1-3", 5_000),
        {
          kind: "marker",
          key: "merged:1-9",
          marker: { code: "joinedOlder", isRenamed: false },
        },
      ]),
    ).toBe(5_000);
  });

  it("is null with no delivered message", () => {
    expect(oldestLineAtMs([])).toBeNull();
    expect(
      oldestLineAtMs([
        { kind: "pending", token: "a", text: "hi", roomId: "1-9" },
      ]),
    ).toBeNull();
  });
});

describe("wasNotHeard", () => {
  const record = after(
    changed("connected", 0),
    changed("reconnecting", 10_000),
    changed("connected", 12_000),
  );

  it("holds for a time that overlaps a stretch", () => {
    expect(wasNotHeard(record, 0, 60_000)).toBe(true);
    expect(wasNotHeard(record, 11_000, 60_000)).toBe(true);
    expect(wasNotHeard(record, 0, 11_000)).toBe(true);
  });

  it("does not hold for a time that only touches a stretch's ends", () => {
    expect(wasNotHeard(record, 12_000, 60_000)).toBe(false);
    expect(wasNotHeard(record, 0, 10_000)).toBe(false);
  });

  it("holds from an open stretch's start to any later time", () => {
    const open = listeningReducer(record, changed("offline", 70_000));
    expect(wasNotHeard(open, 60_000, 1_000_000)).toBe(true);
    expect(wasNotHeard(open, 13_000, 70_000)).toBe(false);
  });
});
