/**
 * Tests of what the rooms feature's store keeps: only the reports of users
 * still eligible, the positions as they stood at the last calculation, and
 * nicknames given and released from each calculation's changes, current at
 * every moment.
 */

import { describe, expect, it } from "vitest";
import {
  initialRoomState,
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

describe("RoomStore lineage", () => {
  const merged = (
    userId: string,
    roomId: string,
    fromRoomId: string,
  ): UserRoomChange => ({
    userId,
    change: { kind: "merged", roomId, fromRoomId },
  });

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
