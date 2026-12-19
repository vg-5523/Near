/**
 * Tests of where the conversation's list stands: the place as the list tells
 * it, the newest row seen and how it moves, the count of messages below it,
 * a line the reader writes, and which changes of room keep the conversation.
 * The rows are made from log lines by the page's own rule for rows. The
 * count is also held, through the page's model, to what the mockup's key
 * says in its three scenes of reading older.
 */

import { describe, expect, it } from "vitest";
import { sceneInputs, sceneStart } from "../gallery/galleryScenes";
import { SCENE_FIXTURES } from "../gallery/scenes";
import { SHOW_EVERYTHING } from "./cussFilter";
import type { Listening } from "./listening";
import {
  AT_NEWEST,
  FIRST_HOLD,
  continuesConversation,
  isNewSend,
  newBelowOf,
  nextListPlace,
  pulledToNewest,
  type ListPlace,
} from "./listPlace";
import type { SeenNicknames } from "./memberList";
import type { LogEntry } from "./messageLog";
import { roomPageModel } from "./roomPage";
import { transcriptRows, type TranscriptRow } from "./transcriptRows";

const ROOM = "1794387600000-12";
const READER = "m7";
const OTHER = "m8";
const T0 = 1_794_390_000_000;
const SECOND_MS = 1_000;
const MINUTE_MS = 60 * SECOND_MS;

const SEEN: SeenNicknames = {
  roomId: ROOM,
  roomIds: new Set([ROOM]),
  byKey: new Map([
    [READER, "Calm Heron"],
    [OTHER, "Lucky Wren"],
  ]),
};

const HEARD: Listening = { hasConnected: true, stretches: [] };

/** A delivered message `id` from `memberKey`, `n` steps of ten seconds after T0. */
function delivered(id: string, memberKey: string, n: number): LogEntry {
  return {
    kind: "delivered",
    isOwn: memberKey === READER,
    message: {
      id,
      sentAtMs: T0 + n * 10 * SECOND_MS,
      roomId: ROOM,
      memberKey,
      nickname: SEEN.byKey.get(memberKey) ?? memberKey,
      text: `line ${id}`,
      token: `token-${id}`,
    },
  };
}

/** The reader's own line `token`, on its way. */
function pending(token: string): LogEntry {
  return { kind: "pending", token, text: `own ${token}`, roomId: ROOM };
}

/** A marker line of a poll that opened. */
function pollMarker(pollId: string): LogEntry {
  return {
    kind: "marker",
    key: `poll:${pollId}`,
    marker: {
      code: "pollOpened",
      pollId,
      creator: OTHER,
      question: "Pizza or tacos?",
    },
  };
}

/** The rows the page makes of `entries`. */
function rowsOf(entries: readonly LogEntry[]): readonly TranscriptRow[] {
  return transcriptRows({
    entries,
    roomId: ROOM,
    you: READER,
    readerName: "Calm Heron",
    seen: SEEN,
    hide: SHOW_EVERYTHING,
    isDense: false,
    listening: HEARD,
    canSend: true,
    cues: null,
    playing: null,
  });
}

/** Messages a1 to a<count> from the other member, ten seconds apart. */
function others(count: number, from = 1): LogEntry[] {
  return Array.from({ length: count }, (_, i) =>
    delivered(`a${String(from + i)}`, OTHER, from + i),
  );
}

describe("nextListPlace", () => {
  const rows = rowsOf(others(6));

  it("is at the newest whenever the list is at its end", () => {
    const older: ListPlace = {
      kind: "older",
      lastKeyInView: "a2",
      lastSeenKey: "a6",
    };
    expect(nextListPlace(older, { isAtEnd: true }, rows)).toBe(AT_NEWEST);
    expect(nextListPlace(AT_NEWEST, { isAtEnd: true }, rows)).toBe(AT_NEWEST);
  });

  it("leaving the end, has seen the newest row there is", () => {
    expect(
      nextListPlace(AT_NEWEST, { isAtEnd: false, lastKeyInView: "a3" }, rows),
    ).toEqual({ kind: "older", lastKeyInView: "a3", lastSeenKey: "a6" });
  });

  it("leaving the end, has seen no line of the reader's own on its way, whose copy will take the newest place", () => {
    const withOwn = rowsOf([...others(4), pending("t1")]);
    expect(
      nextListPlace(
        AT_NEWEST,
        { isAtEnd: false, lastKeyInView: "a2" },
        withOwn,
      ),
    ).toEqual({ kind: "older", lastKeyInView: "a2", lastSeenKey: "a4" });
  });

  it("leaving the end, takes a marker line as seen, and never a silence, which is keyed by the line after it", () => {
    const withMarker = rowsOf([...others(3), pollMarker("p1")]);
    expect(
      nextListPlace(
        AT_NEWEST,
        { isAtEnd: false, lastKeyInView: "a1" },
        withMarker,
      ),
    ).toMatchObject({ lastSeenKey: "poll:p1" });
    const withSilence = rowsOf([
      ...others(2),
      delivered("late", OTHER, 2 + (5 * MINUTE_MS) / (10 * SECOND_MS)),
    ]);
    expect(withSilence.map((row) => row.kind)).toEqual([
      "message",
      "message",
      "silence",
      "message",
    ]);
    // The view's last row is the silence; the newest settled at or above it is a2.
    const place = nextListPlace(
      { kind: "older", lastKeyInView: "a1", lastSeenKey: "a1" },
      { isAtEnd: false, lastKeyInView: "silence:late" },
      withSilence,
    );
    expect(place).toMatchObject({ lastSeenKey: "a2" });
  });

  it("reading down past the newest row seen moves it to the newest settled row in view, and reading up never moves it back", () => {
    const longer = rowsOf(others(10));
    const left = nextListPlace(
      AT_NEWEST,
      { isAtEnd: false, lastKeyInView: "a2" },
      rowsOf(others(6)),
    );
    expect(left).toMatchObject({ lastSeenKey: "a6" });
    const down = nextListPlace(
      left,
      { isAtEnd: false, lastKeyInView: "a8" },
      longer,
    );
    expect(down).toEqual({
      kind: "older",
      lastKeyInView: "a8",
      lastSeenKey: "a8",
    });
    const up = nextListPlace(
      down,
      { isAtEnd: false, lastKeyInView: "a3" },
      longer,
    );
    expect(up).toEqual({
      kind: "older",
      lastKeyInView: "a3",
      lastSeenKey: "a8",
    });
  });

  it("is reading older away from the end before any row has been told in view, and counts from there", () => {
    const left = nextListPlace(
      AT_NEWEST,
      { isAtEnd: false, lastKeyInView: null },
      rows,
    );
    expect(left).toEqual({
      kind: "older",
      lastKeyInView: null,
      lastSeenKey: "a6",
    });
    expect(newBelowOf(rowsOf(others(8)), left)).toBe(2);
    expect(
      nextListPlace(left, { isAtEnd: false, lastKeyInView: null }, rows),
    ).toBe(left);
    expect(
      nextListPlace(left, { isAtEnd: false, lastKeyInView: "a3" }, rows),
    ).toEqual({ kind: "older", lastKeyInView: "a3", lastSeenKey: "a6" });
  });

  it("keeps the newest row seen when the row in view is not among the rows", () => {
    const left: ListPlace = {
      kind: "older",
      lastKeyInView: "a2",
      lastSeenKey: "a5",
    };
    expect(
      nextListPlace(left, { isAtEnd: false, lastKeyInView: "gone" }, rows),
    ).toEqual({ kind: "older", lastKeyInView: "gone", lastSeenKey: "a5" });
  });

  it("gives back the same place when nothing of it changed", () => {
    const left: ListPlace = {
      kind: "older",
      lastKeyInView: "a2",
      lastSeenKey: "a5",
    };
    expect(
      nextListPlace(left, { isAtEnd: false, lastKeyInView: "a2" }, rows),
    ).toBe(left);
  });
});

describe("newBelowOf", () => {
  it("is null at the newest", () => {
    expect(newBelowOf(rowsOf(others(6)), AT_NEWEST)).toBeNull();
  });

  it("counts the messages of others delivered below the newest row seen", () => {
    const place: ListPlace = {
      kind: "older",
      lastKeyInView: "a1",
      lastSeenKey: "a3",
    };
    expect(newBelowOf(rowsOf(others(3)), place)).toBeNull();
    expect(newBelowOf(rowsOf(others(4)), place)).toBe(1);
    expect(newBelowOf(rowsOf(others(17)), place)).toBe(14);
  });

  it("counts neither the reader's own lines, sent or delivered, nor a marker line", () => {
    const place: ListPlace = {
      kind: "older",
      lastKeyInView: "a1",
      lastSeenKey: "a3",
    };
    const rows = rowsOf([
      ...others(3),
      pending("t1"),
      delivered("own", READER, 4),
      pollMarker("p1"),
      delivered("a5", OTHER, 5),
    ]);
    expect(newBelowOf(rows, place)).toBe(1);
  });

  it("counts every message of others when the newest row seen was cut from the front, or none was seen", () => {
    const cut: ListPlace = {
      kind: "older",
      lastKeyInView: "a5",
      lastSeenKey: "a1",
    };
    const kept = rowsOf(others(6, 4));
    expect(kept[0]?.key).toBe("a4");
    expect(newBelowOf(kept, cut)).toBe(6);
    expect(
      newBelowOf(kept, {
        kind: "older",
        lastKeyInView: "a5",
        lastSeenKey: null,
      }),
    ).toBe(6);
  });
});

describe("isNewSend", () => {
  it("is a line of the reader's own on its way that has just become the last row", () => {
    const before = rowsOf(others(3));
    const after = rowsOf([...others(3), pending("t1")]);
    expect(isNewSend(before.at(-1)?.key ?? null, after)).toBe(true);
    expect(isNewSend("t1", after)).toBe(false);
  });

  it("is not a message of another's, nor the reader's own copy delivered, nor no row", () => {
    expect(isNewSend("a3", rowsOf(others(4)))).toBe(false);
    expect(
      isNewSend("a3", rowsOf([...others(3), delivered("own", READER, 4)])),
    ).toBe(false);
    expect(isNewSend(null, [])).toBe(false);
  });
});

describe("continuesConversation", () => {
  const OLDER = "1794387600000-9";

  it("keeps the conversation in the same room and through a merge out of the room left", () => {
    expect(continuesConversation(ROOM, ROOM, [])).toBe(true);
    expect(continuesConversation(ROOM, OLDER, [ROOM])).toBe(true);
  });

  it("ends it at any other change of room, and with no room on either side", () => {
    expect(continuesConversation(ROOM, OLDER, [])).toBe(false);
    expect(continuesConversation(ROOM, OLDER, ["1794387600000-3"])).toBe(false);
    expect(continuesConversation(ROOM, null, [])).toBe(false);
    expect(continuesConversation(null, ROOM, [])).toBe(false);
    expect(continuesConversation(null, null, [])).toBe(true);
  });
});

describe("the count below, in the mockup's scenes of reading older", () => {
  const older = SCENE_FIXTURES.filter(
    (fixture) => fixture.list.kind === "older",
  );

  it("are the three scenes the mockup draws", () => {
    expect(older.map((fixture) => fixture.name)).toEqual([
      "busy-twelve-older",
      "long-conversation-older",
      "reading-older",
    ]);
  });

  it.each(older.map((fixture) => [fixture.name, fixture] as const))(
    "%s: the page's model counts what the mockup's key says",
    (_name, fixture) => {
      const model = roomPageModel(
        sceneInputs(fixture, sceneStart(fixture, SHOW_EVERYTHING), "held"),
      );
      const expected =
        fixture.list.kind === "older" ? fixture.list.newBelow : null;
      expect(model.overlay?.newBelow).toBe(expected);
    },
  );
});

describe("pulledToNewest", () => {
  it("stands at the newest, sent there with one pull more, from a pull to a row too", () => {
    const older = {
      place: {
        kind: "older",
        lastKeyInView: "a1",
        lastSeenKey: "a3",
      } as const,
      pull: { count: 2, toKey: "a1" },
    };
    expect(pulledToNewest(older)).toEqual({
      place: AT_NEWEST,
      pull: { count: 3, toKey: null },
    });
    expect(pulledToNewest(FIRST_HOLD).pull).toEqual({ count: 1, toKey: null });
  });
});
