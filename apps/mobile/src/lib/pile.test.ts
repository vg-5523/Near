/**
 * Tests of the pile's rule: against the table of what the mockup's own script
 * draws for the growing pile, against values worked out by hand from its
 * rule, and, by hand, for what the script cannot be handed: a marker line,
 * and the log moving the reader's own line when its delivery comes.
 */

import { describe, expect, it } from "vitest";
import {
  PILE_VECTORS,
  type PileBrickLook,
  type PileVector,
} from "./lineageVectors";
import {
  EMPTY_MESSAGE_LOG,
  messageLogReducer,
  type DeliveredMessage,
  type LogEntry,
  type MessageLog,
  type MessageLogAction,
} from "./messageLog";
import { pileOf, pileRects, type Pile } from "./pile";

const ME = "m1";
const ROOM = "1-7";

/** A message delivered in `ROOM`, from another member unless `memberKey` is the reader's. */
function message(id: number, memberKey = "m2"): DeliveredMessage {
  return {
    id: `1-${String(id)}`,
    sentAtMs: id,
    roomId: ROOM,
    memberKey,
    nickname: "Kind Owl",
    text: "hello",
    token: `t${String(id)}`,
  };
}

function other(id: number): LogEntry {
  return { kind: "delivered", message: message(id), isOwn: false };
}

/** `count` lines delivered from another member. */
function others(count: number): LogEntry[] {
  return Array.from({ length: count }, (_, i) => other(i + 1));
}

const MARKER: LogEntry = {
  kind: "marker",
  key: "joined:1-3",
  marker: { code: "roomJoined", count: 3 },
};

/** Another member's brick's look, by their cue mod 3. */
const COLOUR_LOOKS: readonly PileBrickLook[] = ["c0", "c1", "c2"];

/** The line of each table letter, and the look the script gives its brick. */
function lineOf(letter: string, index: number): LogEntry {
  const token = `own${String(index)}`;
  switch (letter) {
    case "o":
      return { kind: "delivered", message: message(index, ME), isOwn: true };
    case "p":
      return { kind: "pending", token, text: "hi", roomId: ROOM };
    case "s":
      return { kind: "sent", token, text: "hi", roomId: ROOM };
    case "r":
      return {
        kind: "refused",
        token,
        text: "hi",
        code: "TOO_LONG",
        roomId: ROOM,
      };
    case "n":
      return { kind: "notDelivered", token, text: "hi", roomId: ROOM };
    default:
      return other(index);
  }
}

/** The pile as the table holds it: its count, height, course rectangles and bricks with their looks. */
function drawn(
  pile: Pile | null,
  lookOf: (line: LogEntry | null) => PileBrickLook,
): PileVector | null {
  if (pile === null) {
    return null;
  }
  const layout = pileRects(pile);
  return {
    messages: pile.messages,
    height: layout.height,
    courses: layout.courses.map((r) => [r.left, r.top, r.width, r.height]),
    bricks: layout.bricks.map(({ brick, rect }) => [
      rect.left,
      rect.top,
      rect.width,
      rect.height,
      lookOf(brick.line),
    ]),
  };
}

describe("the pile against what the mockup's script draws", () => {
  it("holds conversations to 600 lines, with 212 dropped, and views at both ends", () => {
    const longest = Math.max(...PILE_VECTORS.map((c) => c.lines.length));
    expect(longest).toBe(600);
    expect(PILE_VECTORS.some((c) => c.droppedBefore === 212)).toBe(true);
    expect(PILE_VECTORS.some((c) => /[psrn]$/u.test(c.lines))).toBe(true);
  });

  for (const conversation of PILE_VECTORS) {
    it(`draws ${String(conversation.lines.length)} lines with ${String(conversation.droppedBefore)} dropped as the script does, from every view`, () => {
      const lines = Array.from(conversation.lines, lineOf);
      const letters = new Map(
        lines.map((line, i) => [line, conversation.lines[i] ?? ""]),
      );
      const lookOf = (line: LogEntry | null): PileBrickLook => {
        if (line === null) {
          return "dropped";
        }
        const letter = letters.get(line) ?? "";
        const colour = /^\d$/u.test(letter)
          ? COLOUR_LOOKS[Number(letter) % COLOUR_LOOKS.length]
          : undefined;
        return colour ?? "own";
      };
      for (const view of conversation.views) {
        const piles = pileOf(
          lines,
          conversation.droppedBefore,
          view.lastIndexInView,
        );
        expect({
          lastIndexInView: view.lastIndexInView,
          head: drawn(piles.head, lookOf),
          foot: drawn(piles.foot, lookOf),
        }).toEqual(view);
      }
    });
  }
});

/** The head's pile and its layout for `kept` lines with `dropped` before them, the view at the newest. */
function head(kept: number, dropped = 0) {
  const pile = pileOf(others(kept), dropped, null).head;
  if (pile === null) {
    throw new Error("no head");
  }
  return { pile, layout: pileRects(pile) };
}

describe("the pile, by hand", () => {
  it("4 messages: 4 bricks in places 0 to 3, the block at its full three rows, 18 high", () => {
    const { pile, layout } = head(4);
    expect(pile.bricks.map((b) => b.place)).toEqual([0, 1, 2, 3]);
    expect(pile.courses).toEqual([]);
    expect(layout.height).toBe(18);
    expect(layout.bricks.map((b) => [b.rect.left, b.rect.top])).toEqual([
      [0, 2],
      [5, 2],
      [10, 2],
      [0, 7],
    ]);
  });

  it("9 messages: 9 bricks, no course, 18 high", () => {
    const { pile, layout } = head(9);
    expect(pile.bricks).toHaveLength(9);
    expect(pile.courses).toEqual([]);
    expect(layout.height).toBe(18);
  });

  it("25 messages: 9 bricks, 2 courses, the upper 4 long, 27 high", () => {
    const { pile, layout } = head(25);
    expect(pile.bricks).toHaveLength(9);
    expect(pile.courses).toEqual([
      { count: 10, capacity: 10 },
      { count: 6, capacity: 20 },
    ]);
    expect(layout.courses.map((c) => [c.top, c.width])).toEqual([
      [2, 4],
      [6, 14],
    ]);
    expect(layout.height).toBe(27);
    expect(Math.min(...layout.bricks.map((b) => b.rect.top))).toBe(11);
    expect(layout.bricks[0]?.brick).toMatchObject({ number: 17, place: 7 });
    expect(layout.bricks[0]?.rect).toEqual({
      left: 5,
      top: 21,
      width: 4,
      height: 4,
    });
  });

  it("99 messages: 9 bricks, 4 courses, 35 high", () => {
    const { pile, layout } = head(99);
    expect(pile.courses.map((c) => c.capacity)).toEqual([10, 20, 40, 80]);
    expect(pile.courses.at(-1)?.count).toBe(20);
    expect(pile.bricks).toHaveLength(9);
    expect(layout.height).toBe(35);
  });

  it("512 messages, 300 kept and 212 dropped: 9 bricks, 6 courses, 43 high", () => {
    const { pile, layout } = head(300, 212);
    expect(pile.messages).toBe(512);
    expect(pile.bricks).toHaveLength(9);
    expect(pile.bricks.every((b) => b.line !== null)).toBe(true);
    expect(pile.courses).toHaveLength(6);
    expect(pile.courses.at(-1)).toEqual({ count: 193, capacity: 320 });
    expect(layout.courses[0]?.width).toBe(8);
    expect(layout.height).toBe(43);
  });

  it("the head at the 1st kept of 300, 212 dropped: 1 brick and 8 empty outlines over 204 messages in courses", () => {
    const lines = others(300);
    const pile = pileOf(lines, 212, 0).head;
    expect(pile?.messages).toBe(213);
    expect(pile?.bricks.map((b) => b.number)).toEqual([
      205, 206, 207, 208, 209, 210, 211, 212, 213,
    ]);
    expect(pile?.bricks.map((b) => b.place)).toEqual([
      6, 7, 8, 0, 1, 2, 3, 4, 5,
    ]);
    expect(pile?.bricks.filter((b) => b.line === null)).toHaveLength(8);
    expect(pile?.bricks.at(-1)?.line).toBe(lines[0]);
    expect(pile?.courses.reduce((sum, c) => sum + c.count, 0)).toBe(204);
  });

  it("the foot below the view numbers on from the head, each brick in its own number's place", () => {
    const lines = others(30);
    const piles = pileOf(lines, 212, 9);
    expect(piles.head?.messages).toBe(222);
    expect(piles.foot?.messages).toBe(20);
    expect(piles.foot?.bricks.map((b) => b.number)).toEqual([
      223, 224, 225, 226, 227, 228, 229, 230, 231,
    ]);
    expect(piles.foot?.bricks.map((b) => b.place)).toEqual([
      6, 7, 8, 0, 1, 2, 3, 4, 5,
    ]);
    expect(piles.foot?.bricks[0]?.line).toBe(lines[10]);
    expect(piles.foot?.courses).toEqual([
      { count: 10, capacity: 10 },
      { count: 1, capacity: 20 },
    ]);
  });

  it("no lines: no pile at either end", () => {
    expect(pileOf([], 0, null)).toEqual({ head: null, foot: null });
  });
});

describe("what the script cannot be handed, by hand", () => {
  it("a marker between two lines takes no number and no brick", () => {
    const [a, b] = others(2);
    if (a === undefined || b === undefined) {
      throw new Error("two lines");
    }
    const pile = pileOf([a, MARKER, b], 0, null).head;
    expect(pile?.messages).toBe(2);
    expect(pile?.bricks.map((x) => [x.number, x.place, x.line])).toEqual([
      [1, 0, a],
      [2, 1, b],
    ]);
  });

  it("the view on a marker splits there, and the marker is in neither count", () => {
    const [a, b] = others(2);
    if (a === undefined || b === undefined) {
      throw new Error("two lines");
    }
    const piles = pileOf([a, MARKER, b], 0, 1);
    expect(piles.head?.messages).toBe(1);
    expect(piles.foot?.bricks.map((x) => [x.number, x.place])).toEqual([
      [2, 1],
    ]);
  });

  const roomAction: MessageLogAction = {
    type: "room",
    roomId: ROOM,
    you: ME,
    nickname: "Quiet Otter",
    mergedFrom: [],
    joined: [],
  };

  function run(actions: readonly MessageLogAction[]): MessageLog {
    return actions.reduce(messageLogReducer, EMPTY_MESSAGE_LOG);
  }

  it("the reader's delivery behind two arrivals: the total holds, the two stand one place earlier, the reader's in the newest", () => {
    const before = run([
      roomAction,
      { type: "delivered", message: message(1) },
      { type: "sent", roomId: ROOM, token: "mine", text: "hi" },
      { type: "delivered", message: message(2) },
      { type: "delivered", message: message(3) },
    ]);
    const waiting = pileOf(before.entries, before.droppedBefore, null).head;
    expect(waiting?.messages).toBe(4);
    expect(waiting?.bricks.map((b) => [b.place, b.line?.kind])).toEqual([
      [0, "delivered"],
      [1, "pending"],
      [2, "delivered"],
      [3, "delivered"],
    ]);

    const after = messageLogReducer(before, {
      type: "delivered",
      message: { ...message(4, ME), token: "mine" },
    });
    const landed = pileOf(after.entries, after.droppedBefore, null).head;
    expect(landed?.messages).toBe(4);
    const placeOf = (id: string): number | undefined =>
      landed?.bricks.find(
        (b) => b.line?.kind === "delivered" && b.line.message.id === id,
      )?.place;
    expect(placeOf("1-2")).toBe(1);
    expect(placeOf("1-3")).toBe(2);
    expect(landed?.bricks.at(-1)?.place).toBe(3);
    expect(landed?.bricks.at(-1)?.line).toMatchObject({
      kind: "delivered",
      isOwn: true,
    });
  });

  it("a waiting line carried from the room left, taken out when accepted: the total falls by one", () => {
    const carried = run([
      roomAction,
      { type: "delivered", message: message(1) },
      { type: "sent", roomId: "1-5", token: "left", text: "hi" },
      { type: "delivered", message: message(2) },
    ]);
    expect(
      pileOf(carried.entries, carried.droppedBefore, null).head?.messages,
    ).toBe(3);
    const accepted = messageLogReducer(carried, {
      type: "accepted",
      token: "left",
    });
    const pile = pileOf(accepted.entries, accepted.droppedBefore, null).head;
    expect(pile?.messages).toBe(2);
    expect(pile?.bricks.map((b) => b.place)).toEqual([0, 1]);
  });
});

describe("what the pile is handed", () => {
  const lines = others(12);
  const newest = pileOf(lines, 3, null);

  it("a view not inside the log is no view: every line is in the head, as the script does with a key it cannot find", () => {
    for (const view of [-1, 12, 40, 1.5, Number.NaN]) {
      expect(pileOf(lines, 3, view)).toEqual(newest);
    }
    expect(newest.head?.messages).toBe(15);
    expect(newest.foot).toBeNull();
  });

  it("the last line of the log as the view is a view, with no foot", () => {
    expect(pileOf(lines, 3, 11)).toEqual(newest);
    expect(pileOf(lines, 3, 10).foot?.messages).toBe(1);
  });

  it("refuses a dropped count that is not a whole number from 0", () => {
    for (const dropped of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => pileOf(lines, dropped, null)).toThrow(RangeError);
    }
    expect(() => pileOf(lines, 0, null)).not.toThrow();
  });

  it("the log run past 300 lines: the numbers run on from its dropped count without a gap", () => {
    const actions: MessageLogAction[] = [
      {
        type: "room",
        roomId: ROOM,
        you: ME,
        nickname: "Quiet Otter",
        mergedFrom: [],
        joined: [],
      },
    ];
    for (let id = 1; id <= 310; id += 1) {
      actions.push({ type: "delivered", message: message(id) });
    }
    const log = actions.reduce(messageLogReducer, EMPTY_MESSAGE_LOG);
    expect(log.entries).toHaveLength(300);
    expect(log.droppedBefore).toBe(10);

    const head = pileOf(log.entries, log.droppedBefore, null).head;
    expect(head?.messages).toBe(310);
    expect(
      head?.bricks.map((b) =>
        b.line?.kind === "delivered" ? [b.number, b.line.message.id] : null,
      ),
    ).toEqual(
      [302, 303, 304, 305, 306, 307, 308, 309, 310].map((n) => [
        n,
        `1-${String(n)}`,
      ]),
    );

    const atOldest = pileOf(log.entries, log.droppedBefore, 0);
    expect(atOldest.head?.messages).toBe(11);
    expect(
      atOldest.head?.bricks.map((b) => [b.number, b.line === null]),
    ).toEqual([
      [3, true],
      [4, true],
      [5, true],
      [6, true],
      [7, true],
      [8, true],
      [9, true],
      [10, true],
      [11, false],
    ]);
    expect(atOldest.head?.bricks.at(-1)?.line).toBe(log.entries[0]);
    expect(atOldest.foot?.messages).toBe(299);
    expect(atOldest.foot?.bricks[0]?.number).toBe(12);
    expect(atOldest.foot?.bricks[0]?.line).toBe(log.entries[1]);
  });
});
