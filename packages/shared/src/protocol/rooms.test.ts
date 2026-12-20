/**
 * Tests of the room state's protocol: nicknames, member keys, room ids and the
 * `room:state` event.
 */

import { describe, expect, it } from "vitest";
import { findEvent } from "./lookup.ts";
import {
  MAX_MERGED_FROM,
  memberKeySchema,
  nicknameSchema,
  roomIdSchema,
  roomStateEvent,
  roomStateOf,
  roomStateSchema,
} from "./rooms.ts";

/** An emoji outside the basic plane: one code point, two UTF-16 units. */
const EMOJI = String.fromCodePoint(0x1f600);

describe("nicknameSchema", () => {
  it("takes 1 to 40 code points, emoji counted as one each", () => {
    expect(nicknameSchema.safeParse("").success).toBe(false);
    expect(nicknameSchema.safeParse("a").success).toBe(true);
    expect(nicknameSchema.safeParse("a".repeat(40)).success).toBe(true);
    expect(nicknameSchema.safeParse("a".repeat(41)).success).toBe(false);
    expect(nicknameSchema.safeParse(EMOJI.repeat(40)).success).toBe(true);
    expect(nicknameSchema.safeParse(EMOJI.repeat(41)).success).toBe(false);
  });

  it("takes spaces between words and letters of any script", () => {
    expect(nicknameSchema.safeParse("Quiet Otter").success).toBe(true);
    expect(nicknameSchema.safeParse("Ölçek Çağrı").success).toBe(true);
    expect(nicknameSchema.safeParse("سارة").success).toBe(true);
  });

  it.each([
    ["a space", "Quiet\u0020Otter"],
    ["a no-break space", "Quiet\u00A0Otter"],
  ])("takes %s between two words", (_label, nickname) => {
    expect(nicknameSchema.safeParse(nickname).success).toBe(true);
  });

  it.each([
    ["only spaces", "   "],
    ["only a tab and a space", "\t "],
    ["only a no-break space", "\u00A0"],
    ["only an ideographic space", "\u3000\u3000"],
    ["a line break", "Quiet\nOtter"],
    ["a carriage return", "Quiet\rOtter"],
    ["a tab", "Quiet\tOtter"],
    ["a NUL", "Quiet\u0000Otter"],
    ["the last C0 control, U+001F", "Quiet\u001FOtter"],
    ["DEL, U+007F", "Quiet\u007FOtter"],
    ["a C1 control, U+0085", "Quiet\u0085Otter"],
    ["the last C1 control, U+009F", "Quiet\u009FOtter"],
    ["a line separator, U+2028", "Quiet\u2028Otter"],
    ["a paragraph separator, U+2029", "Quiet\u2029Otter"],
    ["an Arabic letter mark, U+061C", "\u061CQuiet Otter"],
    ["a left-to-right mark, U+200E", "\u200EQuiet Otter"],
    ["a right-to-left mark, U+200F", "\u200FQuiet Otter"],
    ["a left-to-right embedding, U+202A", "\u202AQuiet Otter"],
    ["a pop directional formatting, U+202C", "Quiet Otter\u202C"],
    ["a right-to-left override, U+202E", "\u202EQuiet Otter"],
    ["a left-to-right isolate, U+2066", "\u2066Quiet Otter"],
    ["a right-to-left isolate, U+2067", "\u2067Quiet Otter"],
    ["a pop directional isolate, U+2069", "Quiet Otter\u2069"],
  ])("refuses %s", (_label, nickname) => {
    expect(nicknameSchema.safeParse(nickname).success).toBe(false);
  });
});

describe("memberKeySchema", () => {
  it("takes m and digits, and refuses a user id the app makes", () => {
    expect(memberKeySchema.safeParse("m1").success).toBe(true);
    expect(memberKeySchema.safeParse("m204").success).toBe(true);
    expect(memberKeySchema.safeParse("Xq3_pR8v-T2mK9aZ1bC4dE").success).toBe(
      false,
    );
    expect(memberKeySchema.safeParse("m").success).toBe(false);
    expect(memberKeySchema.safeParse("m1a").success).toBe(false);
  });
});

describe("roomIdSchema", () => {
  it("takes the server's start time and a counter, and nothing else", () => {
    expect(roomIdSchema.safeParse("1767225600000-3").success).toBe(true);
    expect(roomIdSchema.safeParse("1767225600000").success).toBe(false);
    expect(roomIdSchema.safeParse("a-3").success).toBe(false);
  });
});

describe("room:state", () => {
  const state = {
    reason: "members",
    you: "m1",
    room: {
      id: "1767225600000-3",
      callSign: "Kilo 7",
      beganAtMs: 1_767_225_605_000,
      members: [{ memberKey: "m1", nickname: "Quiet Otter", isLive: true }],
    },
    reachM: null,
    renames: { left: 2, allowed: 3 },
    arrived: ["m1"],
    left: [],
    joined: [{ fromRoomId: "1767225600000-2", count: 3 }],
    mergedFrom: ["1767225600000-1"],
    nearby: null,
    silenced: [],
  };

  it("is found by its name and refuses a user id in a member list", () => {
    expect(findEvent("room:state")).toBe(roomStateEvent);
    expect(roomStateSchema.safeParse(state).success).toBe(true);
    expect(
      roomStateSchema.safeParse({ ...state, arrived: ["user-alpha-secret"] })
        .success,
    ).toBe(false);
  });

  it("tells the reader's own name changes, never fewer than none left", () => {
    expect(
      roomStateSchema.safeParse({ ...state, renames: { left: 0, allowed: 0 } })
        .success,
    ).toBe(true);
    expect(
      roomStateSchema.safeParse({ ...state, renames: { left: -1, allowed: 3 } })
        .success,
    ).toBe(false);
    const { renames, ...untold } = state;
    expect(renames.left).toBe(2);
    expect(roomStateSchema.safeParse(untold).success).toBe(false);
  });

  it("takes a state with no room that names its reader", () => {
    expect(
      roomStateSchema.safeParse(
        roomStateOf({ reason: "reply", you: "m7", room: null, reachM: null }),
      ).success,
    ).toBe(true);
  });

  it("takes `merged` as a reason, and up to MAX_MERGED_FROM rooms merged out of", () => {
    const ids = Array.from(
      { length: MAX_MERGED_FROM + 1 },
      (_, i) => `1767225600000-${String(i + 1)}`,
    );
    expect(
      roomStateSchema.safeParse({
        ...state,
        reason: "merged",
        mergedFrom: ids.slice(0, MAX_MERGED_FROM),
      }).success,
    ).toBe(true);
    expect(
      roomStateSchema.safeParse({ ...state, mergedFrom: ids }).success,
    ).toBe(false);
  });

  it.each([
    ["a missing `joined`", { joined: undefined }],
    ["a missing `mergedFrom`", { mergedFrom: undefined }],
    [
      "a joined room of no members",
      { joined: [{ fromRoomId: "1767225600000-2", count: 0 }] },
    ],
    [
      "a joined room that is not a room id",
      { joined: [{ fromRoomId: "nope", count: 2 }] },
    ],
    ["a merged-from id that is not a room id", { mergedFrom: ["nope"] }],
  ])("refuses %s", (_label, change) => {
    expect(roomStateSchema.safeParse({ ...state, ...change }).success).toBe(
      false,
    );
  });

  it.each([
    ["no reader", undefined],
    ["a null reader", null],
    ["a user id as the reader", "Xq3_pR8v-T2mK9aZ1bC4dE"],
  ])("refuses %s", (_label, you) => {
    expect(roomStateSchema.safeParse({ ...state, you }).success).toBe(false);
    expect(
      roomStateSchema.safeParse({ ...state, room: null, you }).success,
    ).toBe(false);
  });

  it("takes a time of exactly 0 as the time a room began", () => {
    expect(
      roomStateSchema.safeParse({
        ...state,
        room: { ...state.room, beganAtMs: 0 },
      }).success,
    ).toBe(true);
  });

  it.each([
    ["a latitude", 48.8566],
    ["a negative time", -1],
    ["a fraction of a millisecond", 1_767_225_605_000.5],
  ])("refuses %s as the time a room began", (_label, beganAtMs) => {
    expect(
      roomStateSchema.safeParse({
        ...state,
        room: { ...state.room, beganAtMs },
      }).success,
    ).toBe(false);
  });

  it.each(["Kilo 7", "X-ray 99", "Alfa 100"])(
    "takes %s as a call sign",
    (callSign) => {
      expect(
        roomStateSchema.safeParse({
          ...state,
          room: { ...state.room, callSign },
        }).success,
      ).toBe(true);
    },
  );

  it.each(["", "Kilo", "kilo 7", "Kilo 0", "Kilo 07", "Kilo 7 km", "48.8566"])(
    "refuses %j as a call sign",
    (callSign) => {
      expect(
        roomStateSchema.safeParse({
          ...state,
          room: { ...state.room, callSign },
        }).success,
      ).toBe(false);
    },
  );

  it("tells the people about as a band alone, never as a number", () => {
    const told = (nearby: unknown) =>
      roomStateSchema.safeParse({ ...state, room: null, nearby }).success;
    expect(["few", "some", "lots", null].map(told)).toEqual([
      true,
      true,
      true,
      true,
    ]);
    expect([0, 1, 12, "none", "1"].map(told)).toEqual(
      Array.from({ length: 5 }, () => false),
    );
  });
});
