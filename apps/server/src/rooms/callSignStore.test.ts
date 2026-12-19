import { describe, expect, it } from "vitest";
import { callSignSchema } from "@proximity/shared/protocol";
import { createWalkRandom } from "../testing/testRandom.ts";
import {
  CALL_SIGN_WORDS,
  CallSignStore,
  STARTING_CALL_SIGNS,
} from "./callSignStore.ts";
import { ADJECTIVES, ANIMALS } from "./nicknameWords.ts";

const HOUR_MS = 60 * 60_000;
/** Every call sign there is under the starting settings: ten words, 97 numbers. */
const EVERY = CALL_SIGN_WORDS.length * 97;

function ids(count: number, prefix = "r"): string[] {
  return Array.from({ length: count }, (_, i) => `${prefix}${String(i)}`);
}

function signs(
  store: CallSignStore,
  roomIds: readonly string[],
): (string | null)[] {
  return roomIds.map((id) => store.callSignOf(id));
}

describe("CallSignStore", () => {
  it("gives every living room a call sign of its own, none with a number left out", () => {
    const store = new CallSignStore(createWalkRandom(), STARTING_CALL_SIGNS);
    const rooms = ids(EVERY);
    store.follow(rooms, 0);
    const given = signs(store, rooms);
    expect(new Set(given).size).toBe(EVERY);
    for (const sign of given) {
      expect(callSignSchema.safeParse(sign).success).toBe(true);
      expect(sign).not.toMatch(/ (?:69|88)$/u);
    }
  });

  it("keeps a room's call sign while it lasts and forgets it when it ends", () => {
    const store = new CallSignStore(createWalkRandom(), STARTING_CALL_SIGNS);
    store.follow(["a", "b"], 0);
    const [a] = signs(store, ["a"]);
    store.follow(["a", "c"], 5_000);
    store.follow(["c", "a"], 10_000);
    expect(store.callSignOf("a")).toBe(a);
    expect(store.callSignOf("b")).toBe(null);
  });

  it.each([
    ["first", () => 0],
    ["last", (count: number) => count - 1],
  ])(
    "rests an ended room's call sign for six hours, drawing the %s of what is free",
    (_which, below) => {
      // Ten call signs for nine rooms: one is free, and the ended room's rests.
      const store = new CallSignStore(
        { below },
        { ...STARTING_CALL_SIGNS, maxNumber: 1 },
      );
      const eight = ids(8);
      store.follow(["ended", ...eight], 0);
      const resting = store.callSignOf("ended");
      store.follow(eight, 0);
      store.follow([...eight, "soon"], 6 * HOUR_MS - 1);
      expect(store.callSignOf("soon")).not.toBe(resting);
      store.follow([...eight, "soon", "later"], 6 * HOUR_MS);
      expect(store.callSignOf("later")).toBe(resting);
    },
  );

  it("gives the one that has rested longest when none is free, then numbers past the highest", () => {
    const store = new CallSignStore(createWalkRandom(), {
      ...STARTING_CALL_SIGNS,
      maxNumber: 1,
    });
    const ten = ids(10);
    store.follow(ten, 0);
    const [r0, r1] = signs(store, ["r0", "r1"]);
    store.follow(ten.slice(1), 1_000);
    store.follow(ten.slice(2), 2_000);
    const rest = ten.slice(2);
    store.follow([...rest, "x"], 3_000);
    expect(store.callSignOf("x")).toBe(r0);
    store.follow([...rest, "x", "y"], 3_000);
    expect(store.callSignOf("y")).toBe(r1);
    store.follow([...rest, "x", "y", "z", "w"], 3_000);
    expect(signs(store, ["z", "w"])).toEqual(["Alfa 2", "Alfa 3"]);
  });

  it("shares no word with the lists people's nicknames are made from", () => {
    const nicknameWords = new Set(
      [...ADJECTIVES, ...ANIMALS].map((word) => word.toLowerCase()),
    );
    expect(nicknameWords.size).toBeGreaterThan(100);
    for (const word of CALL_SIGN_WORDS) {
      expect(nicknameWords.has(word.toLowerCase())).toBe(false);
    }
  });
});
