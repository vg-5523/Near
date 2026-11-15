/**
 * Tests of what the rooms feature's store keeps: only the reports of users
 * still eligible, the positions as they stood at the last calculation, and
 * nicknames given and released from each calculation's changes, current at
 * every moment.
 */

import { describe, expect, it } from "vitest";
import {
  initialRoomState,
  type Hold,
  type RoomChange,
  type RoomRecord,
  type RoomStepState,
  type UserRoomChange,
} from "@proximity/shared";
import {
  MAX_MERGED_FROM,
  roomStateOf,
  roomStateSchema,
} from "@proximity/shared/protocol";
import type { Random } from "../random.ts";
import {
  createRepeatingRandom,
  createWalkRandom,
} from "../testing/testRandom.ts";
import { ADJECTIVES, ANIMALS } from "./nicknameWords.ts";
import { NicknameError } from "./nicknameStore.ts";
import { RoomStore } from "./roomStore.ts";

const HERE = { lat: 48.8566, lng: 2.3522 };

/** A calculation's state with these rooms, by id, whose members are all eligible, with `alsoEligible` too. */
function stateWith(
  rooms: Readonly<Record<string, readonly string[]>>,
  alsoEligible: readonly string[] = [],
): RoomStepState {
  const records: RoomRecord[] = Object.entries(rooms).map(
    ([id, memberIds], i) => ({
      id,
      counter: i + 1,
      beganAtMs: 1,
      memberIds: [...memberIds],
    }),
  );
  return {
    ...initialRoomState(),
    rooms: records,
    eligibleIds: new Set([...Object.values(rooms).flat(), ...alsoEligible]),
  };
}

const entered = (userId: string, roomId: string): UserRoomChange => ({
  userId,
  change: { kind: "entered", roomId },
});
const left = (userId: string): UserRoomChange => ({
  userId,
  change: { kind: "left" },
});
function members(userId: string, roomId: string): UserRoomChange {
  const change: RoomChange = {
    kind: "members",
    roomId,
    arrivedIds: [],
    leftIds: [],
    joined: [],
  };
  return { userId, change };
}

function storeWith(random: Random = createWalkRandom(), tries = 20) {
  return new RoomStore(1, { random, tries });
}

/** The nickname of each of `userIds`, or `null`. */
function nicknames(store: RoomStore, userIds: readonly string[]) {
  return userIds.map((userId) => store.nicknameOf(userId));
}

describe("RoomStore reports", () => {
  it("gives the position of the last calculation, not of a report since", () => {
    const store = storeWith();
    const there = { lat: 48.8575, lng: 2.3522 };
    store.setReport("u-alpha", HERE, 10);
    expect(store.calculatedPositionOf("u-alpha")).toBeNull();
    store.setStepState(stateWith({}, ["u-alpha"]), []);
    store.setReport("u-alpha", there, 20);
    expect(store.calculatedPositionOf("u-alpha")).toEqual(HERE);
    store.setStepState(stateWith({}, ["u-alpha"]), []);
    expect(store.calculatedPositionOf("u-alpha")).toEqual(there);
    store.setStepState(stateWith({}), []);
    expect(store.calculatedPositionOf("u-alpha")).toBeNull();
  });

  it("forgets the report of a user no longer eligible, and keeps their member key", () => {
    const store = storeWith();
    store.setReport("u-alpha", HERE, 10);
    store.setReport("u-beta", HERE, 10);
    store.setStepState(stateWith({}, ["u-alpha"]), []);
    expect(store.newestReports().map((report) => report.userId)).toEqual([
      "u-alpha",
    ]);
    expect(store.memberKeyOf("u-beta")).toEqual({ key: "m2", number: 2 });
    store.setReport("u-beta", HERE, 30);
    expect(store.memberKeyOf("u-beta")).toEqual({ key: "m2", number: 2 });
  });
});

const merged = (
  userId: string,
  roomId: string,
  fromRoomId: string,
): UserRoomChange => ({
  userId,
  change: { kind: "merged", roomId, fromRoomId },
});

describe("RoomStore lineage", () => {
  it("keeps the newest MAX_MERGED_FROM rooms merged out of, oldest first, so that a state built from them passes its schema", () => {
    const store = storeWith();
    store.setReport("a", HERE, 1);
    store.setStepState(stateWith({ "1-1": ["a"] }), [entered("a", "1-1")]);
    for (let n = 2; n <= MAX_MERGED_FROM + 2; n += 1) {
      const roomId = `1-${String(n)}`;
      store.setStepState(stateWith({ [roomId]: ["a"] }), [
        merged("a", roomId, `1-${String(n - 1)}`),
      ]);
    }
    const lineage = store.mergedFromOf("a");
    expect(lineage).toHaveLength(MAX_MERGED_FROM);
    expect(lineage[0]).toBe("1-2");
    expect(lineage.at(-1)).toBe(`1-${String(MAX_MERGED_FROM + 1)}`);
    expect(
      roomStateSchema.safeParse(
        roomStateOf({
          reason: "reply",
          you: "m1",
          room: null,
          reachM: null,
          mergedFrom: lineage,
        }),
      ).success,
    ).toBe(true);
  });

  it("starts the lineage again at any change of room but a merge, and keeps it through a change of members", () => {
    const store = storeWith();
    for (const id of ["a", "b"]) {
      store.setReport(id, HERE, 1);
    }
    store.setStepState(stateWith({ "1-1": ["a"], "1-2": ["b"] }), [
      entered("a", "1-1"),
      entered("b", "1-2"),
    ]);
    store.setStepState(stateWith({ "1-1": ["a", "b"] }), [
      merged("b", "1-1", "1-2"),
    ]);
    expect(store.mergedFromOf("b")).toEqual(["1-2"]);
    expect(store.mergedFromOf("a")).toEqual([]);
    store.setStepState(stateWith({ "1-1": ["a", "b"] }), [members("b", "1-1")]);
    expect(store.mergedFromOf("b")).toEqual(["1-2"]);
    store.setStepState(stateWith({ "1-1": ["a"], "1-3": ["b"] }), [
      entered("b", "1-3"),
    ]);
    expect(store.mergedFromOf("b")).toEqual([]);
    store.setStepState(stateWith({ "1-1": ["a", "b"] }), [
      merged("b", "1-1", "1-3"),
    ]);
    store.setStepState(stateWith({ "1-1": ["a"] }), [left("b")]);
    expect(store.mergedFromOf("b")).toEqual([]);
  });
});

describe("RoomStore nicknames through a merge", () => {
  const first = `${ADJECTIVES[0] ?? ""} ${ANIMALS[0] ?? ""}`;
  const second = `${ADJECTIVES[1] ?? ""} ${ANIMALS[1] ?? ""}`;

  it("keeps every name when none clashes", () => {
    const store = storeWith();
    store.setStepState(stateWith({ r1: ["a", "b"], r2: ["c", "d"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
      entered("c", "r2"),
      entered("d", "r2"),
    ]);
    const before = nicknames(store, ["a", "b", "c", "d"]);
    expect(new Set(before).size).toBe(4);
    store.setStepState(stateWith({ r1: ["a", "b", "c", "d"] }), [
      members("a", "r1"),
      members("b", "r1"),
      merged("c", "r1", "r2"),
      merged("d", "r1", "r2"),
    ]);
    expect(nicknames(store, ["a", "b", "c", "d"])).toEqual(before);
  });

  it("renames only the crosser on a clash, to a name never given in the room, and spends none of their changes", () => {
    // Every draw is the first pair, so each room's second member is "<first> 2".
    const store = storeWith(createRepeatingRandom([0]), 1);
    store.setStepState(stateWith({ r1: ["a", "b"], r2: ["c", "d"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
      entered("c", "r2"),
      entered("d", "r2"),
    ]);
    expect(store.giveAnotherNickname("c")).toBe(`${first} 3`);
    expect(store.nicknameChangesOf("c", "r2")).toBe(1);
    // c holds "<first> 3", which r1 never gave; d holds "<first> 2", which b holds.
    store.setStepState(stateWith({ r1: ["a", "b", "c", "d"] }), [
      members("a", "r1"),
      members("b", "r1"),
      merged("c", "r1", "r2"),
      merged("d", "r1", "r2"),
    ]);
    // r2's released "<first>" (c's first name) is reserved in r1 too.
    expect(nicknames(store, ["a", "b", "c", "d"])).toEqual([
      first,
      `${first} 2`,
      `${first} 3`,
      `${first} 4`,
    ]);
    expect(store.nicknameChangesOf("c", "r1")).toBe(1);
    expect(store.nicknameChangesOf("d", "r1")).toBe(0);
  });

  it("keeps the larger count of changes when a member is merged back into a room they spent changes in", () => {
    const store = storeWith();
    store.setStepState(stateWith({ r1: ["a", "b"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
    ]);
    for (let i = 0; i < 3; i += 1) {
      store.giveAnotherNickname("b");
    }
    expect(store.nicknameChangesOf("b", "r1")).toBe(3);
    // b is moved to r2, then merged back into r1, where the count lasts.
    store.setStepState(stateWith({ r1: ["a"], r2: ["b", "c"] }), [
      entered("b", "r2"),
      entered("c", "r2"),
    ]);
    expect(store.nicknameChangesOf("b", "r2")).toBe(0);
    store.setStepState(stateWith({ r1: ["a", "b", "c"] }), [
      members("a", "r1"),
      merged("b", "r1", "r2"),
      merged("c", "r1", "r2"),
    ]);
    expect(store.nicknameChangesOf("b", "r1")).toBe(3);
  });

  it("renames a crosser whose name the room has already released", () => {
    const store = storeWith(createRepeatingRandom([0, 0, 1, 1, 1, 1]), 1);
    store.setStepState(stateWith({ r1: ["a", "b"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
    ]);
    expect(nicknames(store, ["a", "b"])).toEqual([first, second]);
    store.setStepState(stateWith({ r1: ["a"] }, ["b"]), [left("b")]);
    store.setStepState(stateWith({ r1: ["a"], r2: ["c"] }), [
      entered("c", "r2"),
    ]);
    // The source repeats: c draws the pair b held in r1.
    expect(store.nicknameOf("c")).toBe(second);
    store.setStepState(stateWith({ r1: ["a", "c"] }), [
      members("a", "r1"),
      merged("c", "r1", "r2"),
    ]);
    expect(store.nicknameOf("c")).not.toBe(second);
    expect(store.nicknameOf("c")).not.toBe(first);
  });

  it("never gives a name released in the absorbed room to anyone in the merged room", () => {
    const store = storeWith(createRepeatingRandom([0]), 1);
    store.setStepState(stateWith({ r1: ["a"], r2: ["c", "d", "e"] }), [
      entered("a", "r1"),
      entered("c", "r2"),
      entered("d", "r2"),
      entered("e", "r2"),
    ]);
    expect(store.nicknameOf("e")).toBe(`${first} 3`);
    store.setStepState(stateWith({ r1: ["a"], r2: ["c", "d"] }, ["e"]), [
      left("e"),
    ]);
    store.setStepState(stateWith({ r1: ["a", "c", "d", "f"] }), [
      members("a", "r1"),
      merged("c", "r1", "r2"),
      merged("d", "r1", "r2"),
      entered("f", "r1"),
    ]);
    // c clashes with a and is renamed, to none d brings; d keeps
    // "<first> 2"; "<first> 3" is e's, released.
    const now = nicknames(store, ["a", "c", "d", "f"]);
    expect(now).not.toContain(`${first} 3`);
    expect(store.nicknameOf("d")).toBe(`${first} 2`);
    expect(new Set(now).size).toBe(4);
  });

  it("names a newcomer after the crossers, so that a crosser keeps a name the newcomer would draw first", () => {
    // a draws the first pair, x the second; at the merge the newcomer n, whose
    // id sorts before x's, draws the second pair first.
    const store = storeWith(createRepeatingRandom([0, 0, 1, 1, 1, 1, 0, 0]), 1);
    store.setStepState(stateWith({ r1: ["a"], r2: ["x"] }), [
      entered("a", "r1"),
      entered("x", "r2"),
    ]);
    expect(store.nicknameOf("x")).toBe(second);
    store.setStepState(stateWith({ r1: ["a", "n", "x"] }), [
      members("a", "r1"),
      entered("n", "r1"),
      merged("x", "r1", "r2"),
    ]);
    expect(store.nicknameOf("x")).toBe(second);
    expect(store.nicknameOf("n")).not.toBe(second);
  });

  it("leaves one holder of a name two absorbed rooms brought", () => {
    const store = storeWith(createRepeatingRandom([0, 0, 1, 1, 1, 1]), 1);
    store.setStepState(stateWith({ r1: ["a"], r2: ["x"], r3: ["y"] }), [
      entered("a", "r1"),
      entered("x", "r2"),
      entered("y", "r3"),
    ]);
    expect(nicknames(store, ["x", "y"])).toEqual([second, second]);
    store.setStepState(stateWith({ r1: ["a", "x", "y"] }), [
      members("a", "r1"),
      merged("x", "r1", "r2"),
      merged("y", "r1", "r3"),
    ]);
    expect(store.nicknameOf("x")).toBe(second);
    expect(nicknames(store, ["a", "x", "y"])).toHaveLength(3);
    expect(new Set(nicknames(store, ["a", "x", "y"])).size).toBe(3);
  });

  it("keeps nothing of a merge whose crosser has no name", () => {
    const store = storeWith();
    store.setStepState(stateWith({ r1: ["a"], r2: ["c"] }), [
      entered("a", "r1"),
      entered("c", "r2"),
    ]);
    const before = nicknames(store, ["a", "c"]);
    expect(() => {
      store.setStepState(stateWith({ r1: ["a", "c", "z"] }), [
        merged("c", "r1", "r2"),
        merged("z", "r1", "r2"),
      ]);
    }).toThrow(NicknameError);
    expect(nicknames(store, ["a", "c"])).toEqual(before);
    expect(store.mergedFromOf("c")).toEqual([]);
  });
});

describe("RoomStore nicknames", () => {
  it("names nobody before a calculation, and nobody a report alone", () => {
    const store = storeWith();
    store.setReport("u-alpha", HERE, 10);
    expect(store.nicknameOf("u-alpha")).toBeNull();
    store.setStepState(stateWith({}, ["u-alpha"]), []);
    expect(store.nicknameOf("u-alpha")).toBeNull();
  });

  it("names every member of a room that begins, each differently, and two words each", () => {
    const store = storeWith();
    store.setStepState(stateWith({ r1: ["a", "b", "c"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
      entered("c", "r1"),
    ]);
    const names = nicknames(store, ["a", "b", "c"]);
    expect(new Set(names).size).toBe(3);
    for (const name of names) {
      expect(name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/u);
    }
  });

  it("names one who joins, and leaves every other member's nickname as it was", () => {
    const store = storeWith();
    store.setStepState(stateWith({ r1: ["a", "b"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
    ]);
    const before = nicknames(store, ["a", "b"]);
    store.setStepState(stateWith({ r1: ["a", "b", "c"] }), [
      members("a", "r1"),
      members("b", "r1"),
      entered("c", "r1"),
    ]);
    expect(nicknames(store, ["a", "b"])).toEqual(before);
    expect(before).not.toContain(store.nicknameOf("c"));
    expect(store.nicknameOf("c")).not.toBeNull();
  });

  it("names nobody anew in a hold, which gives no change", () => {
    const store = storeWith();
    store.setStepState(stateWith({ r1: ["a", "b"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
    ]);
    const before = nicknames(store, ["a", "b"]);
    store.setStepState(stateWith({ r1: ["a", "b"] }), []);
    expect(nicknames(store, ["a", "b"])).toEqual(before);
  });

  it("names those who split off anew in their new room, and keeps the stayers' nicknames", () => {
    const store = storeWith();
    store.setStepState(stateWith({ r1: ["a", "b", "c", "d", "e"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
      entered("c", "r1"),
      entered("d", "r1"),
      entered("e", "r1"),
    ]);
    const before = nicknames(store, ["a", "b", "c", "d", "e"]);
    store.setStepState(stateWith({ r1: ["a", "b", "c"], r2: ["d", "e"] }), [
      members("a", "r1"),
      members("b", "r1"),
      members("c", "r1"),
      entered("d", "r2"),
      entered("e", "r2"),
    ]);
    expect(nicknames(store, ["a", "b", "c"])).toEqual(before.slice(0, 3));
    for (const userId of ["d", "e"]) {
      expect(store.nicknameOf(userId)).not.toBeNull();
      expect(before).not.toContain(store.nicknameOf(userId));
    }
  });

  it("names those who merge in anew, never with a nickname already given in the room they join, and forgets the room that ended", () => {
    // A source that draws the first pair every time: every nickname after the
    // first in a room is the first pair with a number.
    const store = storeWith(createRepeatingRandom([0]), 1);
    const first = `${ADJECTIVES[0] ?? ""} ${ANIMALS[0] ?? ""}`;
    store.setStepState(stateWith({ r1: ["a", "b"], r2: ["c", "d"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
      entered("c", "r2"),
      entered("d", "r2"),
    ]);
    expect(nicknames(store, ["a", "b", "c", "d"])).toEqual([
      first,
      `${first} 2`,
      first,
      `${first} 2`,
    ]);
    store.setStepState(stateWith({ r1: ["a", "b", "c", "d"] }), [
      members("a", "r1"),
      members("b", "r1"),
      entered("c", "r1"),
      entered("d", "r1"),
    ]);
    expect(nicknames(store, ["a", "b", "c", "d"])).toEqual([
      first,
      `${first} 2`,
      `${first} 3`,
      `${first} 4`,
    ]);
    // r2 ended: a room with that id would start with nothing given.
    store.setStepState(stateWith({ r1: ["a", "b", "c", "d"], r2: ["e"] }), [
      entered("e", "r2"),
    ]);
    expect(store.nicknameOf("e")).toBe(first);
  });

  it("releases the nickname of one who times out, gives one who returns a new one, and never gives a released one again in that room", () => {
    const store = storeWith(createRepeatingRandom([0, 0, 0, 0, 1, 1]), 1);
    store.setStepState(stateWith({ r1: ["a", "b"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
    ]);
    const bFirst = store.nicknameOf("b");
    store.setStepState(stateWith({ r1: ["a"] }), [
      members("a", "r1"),
      left("b"),
    ]);
    expect(store.nicknameOf("b")).toBeNull();
    store.setStepState(stateWith({ r1: ["a", "b", "c"] }), [
      members("a", "r1"),
      entered("b", "r1"),
      entered("c", "r1"),
    ]);
    const given = nicknames(store, ["a", "b", "c"]);
    expect(new Set([...given, bFirst]).size).toBe(4);
    expect(given).not.toContain(bFirst);
  });

  it("releases every nickname when a room ends, and forgets the room", () => {
    const store = storeWith(createRepeatingRandom([0]), 1);
    store.setStepState(stateWith({ r1: ["a", "b"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
    ]);
    store.setStepState(stateWith({}), [left("a"), left("b")]);
    expect(nicknames(store, ["a", "b"])).toEqual([null, null]);
    store.setStepState(stateWith({ r1: ["c"] }), [entered("c", "r1")]);
    expect(store.nicknameOf("c")).toBe(
      `${ADJECTIVES[0] ?? ""} ${ANIMALS[0] ?? ""}`,
    );
  });

  it("gives a member who asks for another a nickname never given in the room, and counts it in that room only", () => {
    // Every draw is the first pair, so only the check against what was given keeps a nickname from repeating.
    const store = storeWith(createRepeatingRandom([0]), 1);
    store.setStepState(stateWith({ r1: ["a", "b"], r2: ["c", "d"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
      entered("c", "r2"),
      entered("d", "r2"),
    ]);
    const seen = new Set(nicknames(store, ["a", "b"]));
    const others = nicknames(store, ["b", "c", "d"]);
    for (let asked = 1; asked <= 4; asked += 1) {
      const another = store.giveAnotherNickname("a");
      expect(another).not.toBeNull();
      expect(seen.has(another)).toBe(false);
      seen.add(another);
      expect(store.nicknameOf("a")).toBe(another);
      expect(store.nicknameChangesOf("a", "r1")).toBe(asked);
    }
    expect(nicknames(store, ["b", "c", "d"])).toEqual(others);
    expect(store.nicknameChangesOf("a", "r2")).toBe(0);
    expect(store.nicknameChangesOf("b", "r1")).toBe(0);
    expect(store.giveAnotherNickname("nobody")).toBeNull();
  });

  it("never gives a member who moves the nickname they held in the room they left", () => {
    // Every draw is the first pair: a held it in r1, and r3 has given nothing.
    const store = storeWith(createRepeatingRandom([0]), 1);
    const first = `${ADJECTIVES[0] ?? ""} ${ANIMALS[0] ?? ""}`;
    store.setStepState(stateWith({ r1: ["a", "b"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
    ]);
    expect(store.nicknameOf("a")).toBe(first);
    store.setStepState(stateWith({ r1: ["b", "c"], r3: ["a", "d"] }), [
      entered("a", "r3"),
      members("b", "r1"),
      entered("c", "r1"),
      entered("d", "r3"),
    ]);
    expect(store.nicknameOf("a")).toBe(`${first} 2`);
    // d, who held nothing before, may be given the first pair in r3.
    expect(store.nicknameOf("d")).toBe(first);
  });

  it("keeps a member's count while the room lasts, through leaving and returning, and starts it again in another room", () => {
    const store = storeWith();
    store.setStepState(stateWith({ r1: ["a", "b"], r2: ["c", "d"] }), [
      entered("a", "r1"),
      entered("b", "r1"),
      entered("c", "r2"),
      entered("d", "r2"),
    ]);
    store.giveAnotherNickname("a");
    store.giveAnotherNickname("a");
    store.setStepState(stateWith({ r1: ["b"], r2: ["c", "d"] }), [
      left("a"),
      members("b", "r1"),
    ]);
    store.setStepState(stateWith({ r1: ["a", "b"], r2: ["c", "d"] }), [
      entered("a", "r1"),
      members("b", "r1"),
    ]);
    expect(store.nicknameChangesOf("a", "r1")).toBe(2);
    store.setStepState(stateWith({ r1: ["b"], r2: ["a", "c", "d"] }), [
      entered("a", "r2"),
      members("b", "r1"),
      members("c", "r2"),
      members("d", "r2"),
    ]);
    expect(store.nicknameChangesOf("a", "r2")).toBe(0);
    expect(store.nicknameChangesOf("a", "r1")).toBe(2);
  });

  it("adds the lowest number from 2 once NICKNAME_TRIES draws all hit given nicknames", () => {
    // Draws, two numbers a pair: pair 0, then pair 0 again, then pair 1.
    const random = () => createRepeatingRandom([0, 0, 0, 0, 1, 1]);
    const zero = `${ADJECTIVES[0] ?? ""} ${ANIMALS[0] ?? ""}`;
    const one = `${ADJECTIVES[1] ?? ""} ${ANIMALS[1] ?? ""}`;
    const twoMembers = [entered("a", "r1"), entered("b", "r1")];

    const withOneTry = storeWith(random(), 1);
    withOneTry.setStepState(stateWith({ r1: ["a", "b"] }), twoMembers);
    expect(nicknames(withOneTry, ["a", "b"])).toEqual([zero, `${zero} 2`]);

    const withTwoTries = storeWith(random(), 2);
    withTwoTries.setStepState(stateWith({ r1: ["a", "b"] }), twoMembers);
    expect(nicknames(withTwoTries, ["a", "b"])).toEqual([zero, one]);
  });

  it("keeps nothing of a calculation whose naming throws after it has released one member and named another", () => {
    // Draws in turn, two a pair; -1 draws outside its bound, which throws.
    // a, b and c enter: pair 0 three times, so p, p 2 and p 3 with one try.
    // The failing calculation: a leaves, d enters and draws pair 1, then e
    // enters and draws -1. The retry: d enters alone and draws pair 1 again.
    const draws = [0, 0, 0, 0, 0, 0, 1, 1, -1, 1, 1];
    let next = 0;
    const random: Random = {
      below: (n) => {
        const drawn = draws[next] ?? 0;
        next += 1;
        return drawn === -1 ? n : drawn;
      },
    };
    const store = storeWith(random, 1);
    const ids = ["a", "b", "c", "d", "e"];
    const at = (i: number) => ({ lat: HERE.lat + i / 10_000, lng: HERE.lng });
    ["a", "b", "c"].forEach((id, i) => {
      store.setReport(id, at(i), 10);
    });
    const ready = stateWith({ r1: ["a", "b", "c"] });
    store.setStepState(ready, [
      entered("a", "r1"),
      entered("b", "r1"),
      entered("c", "r1"),
    ]);
    const before = nicknames(store, ["a", "b", "c"]);
    // Reports since the calculation: a moves, d and e arrive.
    store.setReport("a", at(9), 20);
    store.setReport("d", at(3), 20);
    store.setReport("e", at(4), 20);
    const reportsBefore = store.newestReports();
    const positionsBefore = ids.map((id) => store.calculatedPositionOf(id));
    expect(positionsBefore).toEqual([at(0), at(1), at(2), null, null]);
    expect(() => {
      store.setStepState(stateWith({ r1: ["b", "c", "d", "e"] }), [
        left("a"),
        members("b", "r1"),
        members("c", "r1"),
        entered("d", "r1"),
        entered("e", "r1"),
      ]);
    }).toThrow(/outside its bound/u);
    expect(next).toBe(9);
    expect(store.stepState()).toBe(ready);
    expect(nicknames(store, ids)).toEqual([...before, null, null]);
    // Neither the reports nor the kept positions moved on: a, no longer
    // eligible in the failed state, still has her report.
    expect(store.newestReports()).toEqual(reportsBefore);
    expect(ids.map((id) => store.calculatedPositionOf(id))).toEqual(
      positionsBefore,
    );

    // The nickname drawn for d in the failed calculation is still free.
    store.setStepState(stateWith({ r1: ["a", "b", "c", "d"] }), [
      members("a", "r1"),
      members("b", "r1"),
      members("c", "r1"),
      entered("d", "r1"),
    ]);
    expect(store.nicknameOf("d")).toBe(
      `${ADJECTIVES[1] ?? ""} ${ANIMALS[1] ?? ""}`,
    );
  });
});

describe("member keys", () => {
  function store(): RoomStore {
    return new RoomStore(1, { random: createWalkRandom(), tries: 20 });
  }

  it("forgets the key of a user with no report, no hold and no room they were in, and gives them a new one when they report again", () => {
    const kept = store();
    kept.setReport("u1", HERE, 1);
    const first = kept.memberKeyOf("u1");
    kept.setStepState(initialRoomState(), []);
    expect(kept.forgetUnusedMemberKeys()).toBe(1);
    expect(kept.memberKeyOf("u1")).toBeNull();
    expect(kept.userIdOf(first?.key ?? "")).toBeNull();
    kept.setReport("u1", HERE, 2);
    expect(kept.memberKeyOf("u1")?.key).not.toBe(first?.key);
  });

  it("keeps the key of a user with a report not yet calculated", () => {
    const kept = store();
    kept.setReport("u1", HERE, 1);
    expect(kept.forgetUnusedMemberKeys()).toBe(0);
    expect(kept.memberKeyOf("u1")).not.toBeNull();
  });

  it("keeps the key of a user who left a room while that room still exists, and forgets it once the room ends", () => {
    const kept = store();
    for (const userId of ["a", "b", "c"]) {
      kept.setReport(userId, HERE, 1);
    }
    kept.setStepState(stateWith({ "1-1": ["a", "b", "c"] }), [
      entered("a", "1-1"),
      entered("b", "1-1"),
      entered("c", "1-1"),
    ]);
    const key = kept.memberKeyOf("c")?.key;
    kept.setStepState(stateWith({ "1-1": ["a", "b"] }), [left("c")]);
    expect(kept.forgetUnusedMemberKeys()).toBe(0);
    expect(kept.memberKeyOf("c")?.key).toBe(key);
    kept.setStepState(initialRoomState(), [left("a"), left("b")]);
    expect(kept.forgetUnusedMemberKeys()).toBe(3);
    expect(kept.memberKeyCount).toBe(0);
  });

  it("keeps the key of a user who is held", () => {
    const kept = store();
    kept.setReport("a", HERE, 1);
    const held: Hold = {
      destination: { kind: "none" },
      startedAtMs: 1,
      isMergeKept: false,
      isForWidth: false,
    };
    kept.setStepState(
      { ...initialRoomState(), holds: new Map([["a", held]]) },
      [],
    );
    expect(kept.forgetUnusedMemberKeys()).toBe(0);
  });

  it("keeps no more keys than users present under a flood of ids that each report once", () => {
    const kept = store();
    for (let i = 0; i < 10_000; i += 1) {
      kept.setReport(`u${String(i)}`, HERE, i);
      if (i % 100 === 99) {
        kept.setStepState(initialRoomState(), []);
        kept.forgetUnusedMemberKeys();
        expect(kept.memberKeyCount).toBe(0);
      }
    }
  });
});
