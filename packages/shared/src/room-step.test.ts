/**
 * Tests of the room step for what is awkward to reach through the server: the
 * exact calculation at which a hold frees, a hold restarting, "a new room" as
 * one destination, holds carrying on into a room that began, counted members
 * when nobody is live, ids compared as numbers, which room survives when a
 * group may claim several, an even split and its keeper, the merge tag and
 * the kept tag with what each tells (`merged` and `joined`), and rule 5's
 * skip test.
 *
 * The spec's own cases run on the real server, in `apps/server`.
 */

import { describe, expect, it } from "vitest";
import { evenSplitKeeper } from "./even-split.ts";
import { positionAt, type Position } from "./position.ts";
import { InvalidParameterError } from "./refusal.ts";
import {
  STARTING_ROOM_SETTINGS,
  advanceRooms,
  initialRoomState,
  needsCalculation,
  roomOfUser,
  type RoomChange,
  type RoomReport,
  type RoomSettings,
  type RoomStepResult,
  type RoomStepState,
} from "./room-step.ts";

const START_MS = 1_000_000;
const HOLD_MS = STARTING_ROOM_SETTINGS.roomHoldMs;
const ORIGIN: Position = { lat: 10, lng: 20 };
/** Two spots 2 km apart: nobody at one is in reach of anybody at the other. */
const NORTH = positionAt(ORIGIN, 2_000, 0);
const SOUTH = positionAt(ORIGIN, 2_000, 180);
const FAR_EAST = positionAt(ORIGIN, 6_000, 90);
const FAR_WEST = positionAt(ORIGIN, 6_000, 270);

/** Places users 10 m apart in a row starting at `at`, so they form one group. */
function row(at: Position, count: number): Position[] {
  return Array.from({ length: count }, (_, i) => positionAt(at, 10 * i, 90));
}

/** The reports a test keeps, newest per user, with a rising sequence. */
interface Reports {
  readonly byUser: Map<string, RoomReport>;
  sequence: number;
}

function newReports(): Reports {
  return { byUser: new Map(), sequence: 0 };
}

function report(
  reports: Reports,
  userId: string,
  position: Position,
  atMs: number,
): void {
  reports.byUser.set(userId, {
    userId,
    position,
    receivedAtMs: atMs,
    sequence: reports.sequence++,
  });
}

/** Every user reports again from where they last were, so that everyone stays live. */
function refresh(reports: Reports, atMs: number): void {
  for (const last of [...reports.byUser.values()]) {
    report(reports, last.userId, last.position, atMs);
  }
}

function allReports(reports: Reports): RoomReport[] {
  return [...reports.byUser.values()];
}

/** The seed of the even split every step here runs with, unless a test hands in another. */
const SEED = 0;

function stepResult(
  state: RoomStepState,
  reports: Reports,
  nowMs: number,
  settings: RoomSettings = STARTING_ROOM_SETTINGS,
  evenSplitSeed: number = SEED,
): RoomStepResult {
  return advanceRooms(state, {
    nowMs,
    serverStartMs: START_MS,
    evenSplitSeed,
    reports: allReports(reports),
    settings,
  });
}

function step(
  state: RoomStepState,
  reports: Reports,
  nowMs: number,
  settings: RoomSettings = STARTING_ROOM_SETTINGS,
  evenSplitSeed: number = SEED,
): RoomStepState {
  return stepResult(state, reports, nowMs, settings, evenSplitSeed).state;
}

function roomIdOf(state: RoomStepState, userId: string): string | null {
  return roomOfUser(state, userId)?.id ?? null;
}

/** A room of `ids` at one spot, formed at `atMs`. */
function formRoom(
  reports: Reports,
  ids: readonly string[],
  at: Position,
  atMs: number,
  settings: RoomSettings = STARTING_ROOM_SETTINGS,
): RoomStepState {
  row(at, ids.length).forEach((position, i) => {
    report(reports, ids[i] ?? "", position, atMs);
  });
  return step(initialRoomState(), reports, atMs, settings);
}

describe("advanceRooms: the hold", () => {
  it("frees a user at the first calculation ROOM_HOLD after the hold began, not before", () => {
    const reports = newReports();
    const ids = ["a", "b", "c", "d", "e", "f"];
    let state = formRoom(reports, ids, ORIGIN, START_MS);
    const room = roomIdOf(state, "a");
    expect(room).toBe(`${String(START_MS)}-1`);

    // Three parts of two: none holds more than half, and none is an even half.
    const splitMs = START_MS + 10_000;
    report(reports, "a", NORTH, splitMs);
    report(reports, "b", positionAt(NORTH, 10, 90), splitMs);
    report(reports, "c", SOUTH, splitMs);
    report(reports, "d", positionAt(SOUTH, 10, 90), splitMs);
    report(reports, "e", FAR_EAST, splitMs);
    report(reports, "f", positionAt(FAR_EAST, 10, 90), splitMs);
    state = step(state, reports, splitMs);
    expect(state.holds.get("a")).toEqual({
      destination: { kind: "newRoom" },
      startedAtMs: splitMs,
      isMergeKept: false,
      isForWidth: false,
    });

    state = step(state, reports, splitMs + HOLD_MS - 1);
    for (const id of ids) {
      expect(roomIdOf(state, id)).toBe(room);
    }

    state = step(state, reports, splitMs + HOLD_MS);
    // The marked groups begin their rooms in spec 001's group order.
    expect(roomIdOf(state, "a")).toBe(`${String(START_MS)}-2`);
    expect(roomIdOf(state, "b")).toBe(`${String(START_MS)}-2`);
    expect(roomIdOf(state, "c")).toBe(`${String(START_MS)}-3`);
    expect(roomIdOf(state, "d")).toBe(`${String(START_MS)}-3`);
    expect(roomIdOf(state, "e")).toBe(`${String(START_MS)}-4`);
    expect(roomIdOf(state, "f")).toBe(`${String(START_MS)}-4`);
    expect(state.rooms.map((r) => r.id)).not.toContain(room);
    expect(state.holds.size).toBe(0);
  });

  it("restarts a hold when its destination changes", () => {
    const reports = newReports();
    let state = formRoom(reports, ["a", "b", "c", "d", "e"], ORIGIN, START_MS);
    const room = roomIdOf(state, "a");

    // d and e walk off together: a new room is their destination.
    const splitMs = START_MS + 10_000;
    report(reports, "d", NORTH, splitMs);
    report(reports, "e", positionAt(NORTH, 10, 90), splitMs);
    state = step(state, reports, splitMs);
    expect(state.holds.get("d")?.startedAtMs).toBe(splitMs);

    // Then they part, each out of everyone's reach: no room is their destination.
    const partMs = splitMs + 30_000;
    report(reports, "d", FAR_EAST, partMs);
    report(reports, "e", FAR_WEST, partMs);
    state = step(state, reports, partMs);
    expect(state.holds.get("d")).toEqual({
      destination: { kind: "none" },
      startedAtMs: partMs,
      isMergeKept: false,
      isForWidth: false,
    });

    refresh(reports, splitMs + HOLD_MS - 1_000);
    state = step(state, reports, splitMs + HOLD_MS);
    expect(roomIdOf(state, "d")).toBe(room);
    state = step(state, reports, partMs + HOLD_MS - 1);
    expect(roomIdOf(state, "d")).toBe(room);
    state = step(state, reports, partMs + HOLD_MS);
    expect(roomIdOf(state, "d")).toBeNull();
    expect(roomIdOf(state, "e")).toBeNull();
    expect(roomIdOf(state, "a")).toBe(room);
  });

  it("keeps 'a new room' one destination while the marked group's makeup changes", () => {
    const reports = newReports();
    let state = formRoom(reports, ["a", "b", "c", "d", "e"], ORIGIN, START_MS);

    const splitMs = START_MS + 10_000;
    report(reports, "d", NORTH, splitMs);
    report(reports, "e", positionAt(NORTH, 10, 90), splitMs);
    state = step(state, reports, splitMs);

    // A newcomer joins them; the group is new, the destination is not.
    const joinMs = splitMs + 30_000;
    report(reports, "f", positionAt(NORTH, 20, 90), joinMs);
    state = step(state, reports, joinMs);
    expect(roomIdOf(state, "f")).toBeNull();
    expect(state.holds.get("d")?.startedAtMs).toBe(splitMs);

    refresh(reports, splitMs + HOLD_MS - 1_000);
    state = step(state, reports, splitMs + HOLD_MS);
    const newRoom = roomOfUser(state, "d");
    expect(newRoom?.memberIds).toEqual(["d", "e", "f"]);
    expect(newRoom?.beganAtMs).toBe(splitMs + HOLD_MS);
  });

  it("carries a hold on, with its start, as a hold for the room its marked group began", () => {
    const reports = newReports();
    let state = formRoom(reports, ["a", "b", "c"], ORIGIN, START_MS);
    const room = roomIdOf(state, "a");

    // c walks to two newcomers, who have no room and begin one at once.
    const moveMs = START_MS + 10_000;
    report(reports, "c", NORTH, moveMs);
    report(reports, "n1", positionAt(NORTH, 10, 90), moveMs);
    report(reports, "n2", positionAt(NORTH, 20, 90), moveMs);
    state = step(state, reports, moveMs);
    const newRoom = roomIdOf(state, "n1");
    expect(newRoom).toBe(`${String(START_MS)}-2`);
    expect(roomIdOf(state, "c")).toBe(room);
    expect(state.holds.get("c")).toEqual({
      destination: { kind: "room", roomId: newRoom },
      startedAtMs: moveMs,
      isMergeKept: false,
      isForWidth: false,
    });

    state = step(state, reports, moveMs + 5_000);
    expect(state.holds.get("c")?.startedAtMs).toBe(moveMs);
    refresh(reports, moveMs + HOLD_MS - 1_000);
    state = step(state, reports, moveMs + HOLD_MS - 1);
    expect(roomIdOf(state, "c")).toBe(room);
    state = step(state, reports, moveMs + HOLD_MS);
    expect(roomIdOf(state, "c")).toBe(newRoom);
  });

  it("frees a user after a ROOM_HOLD of 20 seconds, read from the settings, not LIVE_WINDOW", () => {
    const settings: RoomSettings = {
      ...STARTING_ROOM_SETTINGS,
      roomHoldMs: 20_000,
    };
    const reports = newReports();
    let state = formRoom(reports, ["a", "b", "c"], ORIGIN, START_MS, settings);
    const room = roomIdOf(state, "a");

    const leaveMs = START_MS + 10_000;
    report(reports, "c", NORTH, leaveMs);
    state = step(state, reports, leaveMs, settings);
    expect(state.holds.get("c")?.startedAtMs).toBe(leaveMs);

    state = step(state, reports, leaveMs + 19_999, settings);
    expect(roomIdOf(state, "c")).toBe(room);
    // a and b are still live and keep the room; only c is held.
    expect([...state.holds.keys()]).toEqual(["c"]);
    state = step(state, reports, leaveMs + 20_000, settings);
    expect(roomIdOf(state, "c")).toBeNull();
    expect(roomIdOf(state, "a")).toBe(room);
  });

  it("counts a user live for a LIVE_WINDOW of 20 seconds, read from the settings, not ROOM_HOLD", () => {
    const settings: RoomSettings = {
      ...STARTING_ROOM_SETTINGS,
      liveWindowMs: 20_000,
    };
    const reports = newReports();
    let state = formRoom(reports, ["a", "b"], ORIGIN, START_MS, settings);
    state = step(state, reports, START_MS + 20_000, settings);
    expect([...state.liveIds].sort()).toEqual(["a", "b"]);
    state = step(state, reports, START_MS + 20_001, settings);
    expect([...state.liveIds]).toEqual([]);
  });

  it("begins a marked group's room only once MIN_ROOM_SIZE of its users are ready", () => {
    const settings: RoomSettings = {
      ...STARTING_ROOM_SETTINGS,
      groupParameters: {
        ...STARTING_ROOM_SETTINGS.groupParameters,
        minRoomSize: 3,
      },
    };
    const reports = newReports();
    let state = formRoom(reports, ["a", "b", "c"], ORIGIN, START_MS, settings);

    // c walks to two newcomers: with only the two of them ready, three are not.
    const moveMs = START_MS + 10_000;
    report(reports, "c", NORTH, moveMs);
    report(reports, "n1", positionAt(NORTH, 10, 90), moveMs);
    report(reports, "n2", positionAt(NORTH, 20, 90), moveMs);
    state = step(state, reports, moveMs, settings);
    expect(roomIdOf(state, "n1")).toBeNull();
    expect(state.holds.get("c")?.destination).toEqual({ kind: "newRoom" });

    refresh(reports, moveMs + HOLD_MS - 1_000);
    state = step(state, reports, moveMs + HOLD_MS, settings);
    expect(roomOfUser(state, "n1")?.memberIds).toEqual(["c", "n1", "n2"]);
  });
});

describe("advanceRooms: claims", () => {
  it("counts every member of a room with no live member", () => {
    const reports = newReports();
    let state = formRoom(reports, ["a", "b", "c", "d"], ORIGIN, START_MS);
    const room = roomIdOf(state, "a");

    // Two minutes on, none of the four is live, and a newcomer stands among them.
    const laterMs = START_MS + 120_000;
    state = step(state, reports, laterMs);
    expect(state.liveIds.size).toBe(0);
    report(reports, "n", positionAt(ORIGIN, 5, 0), laterMs + 1_000);
    state = step(state, reports, laterMs + 5_000);
    expect(roomIdOf(state, "n")).toBe(room);
  });

  it("breaks a tie between rooms that began together by the lower counter, as a number", () => {
    const reports = newReports();
    const spot = row(ORIGIN, 6);
    ["a", "b", "c", "d", "e", "f"].forEach((id, i) => {
      report(reports, id, spot[i] ?? ORIGIN, START_MS);
    });
    const state: RoomStepState = {
      ...initialRoomState(),
      rooms: [
        { id: "7-9", counter: 9, beganAtMs: 0, memberIds: ["a", "b", "c"] },
        { id: "7-10", counter: 10, beganAtMs: 0, memberIds: ["d", "e", "f"] },
      ],
      nextCounter: 11,
    };
    const next = step(state, reports, START_MS);
    expect(next.holds.get("d")?.destination).toEqual({
      kind: "room",
      roomId: "7-9",
    });
    expect(next.holds.has("a")).toBe(false);
  });
});

/** One room of a hand-made state: `counter`, when it began, and its members. */
interface RoomSpec {
  readonly counter: number;
  readonly beganAtMs: number;
  readonly memberIds: readonly string[];
}

/** A state holding `rooms`, with ids made from `START_MS` and each room's counter. */
function stateWith(rooms: readonly RoomSpec[]): RoomStepState {
  return {
    ...initialRoomState(),
    rooms: rooms.map((room) => ({
      id: `${String(START_MS)}-${String(room.counter)}`,
      counter: room.counter,
      beganAtMs: room.beganAtMs,
      memberIds: [...room.memberIds].sort(),
    })),
    nextCounter: Math.max(...rooms.map((room) => room.counter)) + 1,
  };
}

/** Everyone in `ids` reports in one row at `ORIGIN`, so they form one group; those in `staleIds` report too long ago to be live. */
function oneGroup(
  ids: readonly string[],
  nowMs: number,
  staleIds: readonly string[] = [],
): Reports {
  const reports = newReports();
  const spots = row(ORIGIN, ids.length);
  ids.forEach((id, i) => {
    const atMs = staleIds.includes(id) ? nowMs - 120_000 : nowMs;
    report(reports, id, spots[i] ?? ORIGIN, atMs);
  });
  return reports;
}

/** The room every user moving at this calculation is held for, after checking they all share one. */
function survivorOf(state: RoomStepState): string {
  const targets = new Set(
    [...state.holds.values()].map((hold) =>
      hold.destination.kind === "room" ? hold.destination.roomId : "other",
    ),
  );
  expect(targets.size).toBe(1);
  return [...targets][0] ?? "";
}

describe("advanceRooms: which room survives a merge", () => {
  it("keeps the oldest room, not the one with the most live members", () => {
    const nowMs = START_MS + 60_000;
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["h", "i"] },
      { counter: 2, beganAtMs: START_MS + 10_000, memberIds: ["e", "f", "g"] },
      {
        counter: 3,
        beganAtMs: START_MS + 20_000,
        memberIds: ["a", "b", "c", "d"],
      },
    ]);
    const reports = oneGroup(
      ["a", "b", "c", "d", "e", "f", "g", "h", "i"],
      nowMs,
    );
    const next = step(state, reports, nowMs);
    expect(survivorOf(next)).toBe(`${String(START_MS)}-1`);
    expect(next.holds.has("h")).toBe(false);
    expect(next.holds.has("a")).toBe(true);
    expect(next.holds.has("e")).toBe(true);
  });

  it("keeps an older room with one live member against a younger one with three", () => {
    const nowMs = START_MS + 300_000;
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["a", "b", "c", "d"] },
      { counter: 2, beganAtMs: START_MS + 10_000, memberIds: ["e", "f", "g"] },
    ]);
    const reports = oneGroup(["a", "b", "c", "d", "e", "f", "g"], nowMs, [
      "b",
      "c",
      "d",
    ]);
    const next = step(state, reports, nowMs);
    expect([...next.liveIds].sort()).toEqual(["a", "e", "f", "g"]);
    expect(survivorOf(next)).toBe(`${String(START_MS)}-1`);
  });

  it("lets an older room with no live member win against a younger one with a live member", () => {
    const nowMs = START_MS + 300_000;
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["a", "b", "c", "d"] },
      { counter: 2, beganAtMs: START_MS + 10_000, memberIds: ["e", "f"] },
    ]);
    const reports = oneGroup(["a", "b", "c", "d", "e", "f"], nowMs, [
      "a",
      "b",
      "c",
      "d",
    ]);
    const next = step(state, reports, nowMs);
    expect([...next.liveIds].sort()).toEqual(["e", "f"]);
    expect(survivorOf(next)).toBe(`${String(START_MS)}-1`);
    expect(next.holds.has("e")).toBe(true);
    expect(next.holds.has("a")).toBe(false);
  });

  it("keeps the oldest room when none of the merging rooms has a live member", () => {
    const nowMs = START_MS + 300_000;
    const ids = ["a", "b", "c", "d", "e", "f", "g"];
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["a", "b"] },
      {
        counter: 2,
        beganAtMs: START_MS + 10_000,
        memberIds: ["c", "d", "e", "f", "g"],
      },
    ]);
    const next = step(state, oneGroup(ids, nowMs, ids), nowMs);
    expect(next.liveIds.size).toBe(0);
    expect(survivorOf(next)).toBe(`${String(START_MS)}-1`);
  });

  it("moves the majority of a younger room that walks into an older room into the older room", () => {
    const nowMs = START_MS + 300_000;
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["j", "k", "l"] },
      {
        counter: 2,
        beganAtMs: START_MS + 10_000,
        memberIds: ["a", "b", "c", "d", "e", "p", "q", "r", "s"],
      },
    ]);
    const reports = oneGroup(["a", "b", "c", "d", "e", "j", "k", "l"], nowMs);
    for (const id of ["p", "q", "r", "s"]) {
      report(reports, id, NORTH, nowMs);
    }
    const next = step(state, reports, nowMs);
    // The walkers are more than half of their room of 9, and all of the room of 3 is there.
    for (const id of ["a", "b", "c", "d", "e"]) {
      expect(next.holds.get(id)?.destination).toEqual({
        kind: "room",
        roomId: `${String(START_MS)}-1`,
      });
    }
    for (const id of ["j", "k", "l"]) {
      expect(next.holds.has(id)).toBe(false);
    }
    expect(next.holds.get("p")?.destination).toEqual({ kind: "newRoom" });
  });

  it("moves people who left a room first back into it when more than half of those left behind follow them", () => {
    const nowMs = START_MS + 300_000;
    const state = stateWith([
      {
        counter: 1,
        beganAtMs: START_MS,
        memberIds: ["e", "f", "g", "h", "i"],
      },
      {
        counter: 2,
        beganAtMs: START_MS + 60_000,
        memberIds: ["a", "b", "c", "d"],
      },
    ]);
    const reports = oneGroup(["a", "b", "c", "d", "e", "f", "g"], nowMs);
    for (const id of ["h", "i"]) {
      report(reports, id, positionAt(NORTH, id === "h" ? 0 : 10, 90), nowMs);
    }
    const next = step(state, reports, nowMs);
    // 4 of a room of 9 left first and have the younger room; 3 of the 5 left behind join them.
    for (const id of ["a", "b", "c", "d"]) {
      expect(next.holds.get(id)?.destination).toEqual({
        kind: "room",
        roomId: `${String(START_MS)}-1`,
      });
    }
    for (const id of ["e", "f", "g"]) {
      expect(next.holds.has(id)).toBe(false);
    }
    expect(next.holds.get("h")?.destination).toEqual({ kind: "newRoom" });
  });

  it("moves a whole younger group into an older room whose only counted member the widening search joined to it", () => {
    const nowMs = START_MS + 300_000;
    const oldRoom = `${String(START_MS)}-1`;
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["o", "s"] },
      { counter: 2, beganAtMs: START_MS + 10_000, memberIds: ["a", "b", "c"] },
    ]);
    // "o" stands 300 m from the three: further than LINK_DISTANCE, within REACH_LIMIT.
    // "s", the older room's other member, is not live and stands far away.
    const reports = oneGroup(["a", "b", "c"], nowMs);
    report(reports, "o", positionAt(ORIGIN, 300, 180), nowMs);
    report(reports, "s", FAR_EAST, nowMs - 120_000);
    let next = step(state, reports, nowMs);
    expect([...next.liveIds].sort()).toEqual(["a", "b", "c", "o"]);
    for (const id of ["a", "b", "c"]) {
      expect(next.holds.get(id)?.destination).toEqual({
        kind: "room",
        roomId: oldRoom,
      });
    }
    expect(next.holds.has("o")).toBe(false);

    for (const id of ["a", "b", "c", "o"]) {
      const last = reports.byUser.get(id);
      report(reports, id, last?.position ?? ORIGIN, nowMs + HOLD_MS);
    }
    next = step(next, reports, nowMs + HOLD_MS);
    for (const id of ["a", "b", "c", "o"]) {
      expect(roomIdOf(next, id)).toBe(oldRoom);
    }
    expect(next.rooms.map((room) => room.id)).not.toContain(
      `${String(START_MS)}-2`,
    );
  });

  it("puts a newcomer in a group that may claim several rooms into the oldest at once, while the others are held", () => {
    const nowMs = START_MS + 60_000;
    const oldRoom = `${String(START_MS)}-1`;
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["h", "i"] },
      { counter: 2, beganAtMs: START_MS + 10_000, memberIds: ["a", "b", "c"] },
    ]);
    const next = step(
      state,
      oneGroup(["a", "b", "c", "h", "i", "n"], nowMs),
      nowMs,
    );
    expect(roomIdOf(next, "n")).toBe(oldRoom);
    expect(next.holds.has("n")).toBe(false);
    for (const id of ["a", "b", "c"]) {
      expect(roomIdOf(next, id)).toBe(`${String(START_MS)}-2`);
      expect(next.holds.get(id)?.destination).toEqual({
        kind: "room",
        roomId: oldRoom,
      });
    }
  });
});

/** The first seed under which the keeper of `roomId` among `countedIds` is one of `half`. */
function seedKeeping(
  roomId: string,
  countedIds: readonly string[],
  half: readonly string[],
): number {
  for (let seed = 0; seed < 1_000; seed += 1) {
    if (half.includes(evenSplitKeeper(seed, roomId, countedIds) ?? "")) {
      return seed;
    }
  }
  throw new Error("No seed under 1,000 keeps the room with that half.");
}

describe("advanceRooms: an even split", () => {
  const room = `${String(START_MS)}-1`;
  const ids = ["a", "b", "c", "d"];

  for (const keepers of [
    ["a", "b"],
    ["c", "d"],
  ]) {
    for (const northIds of [
      ["a", "b"],
      ["c", "d"],
    ]) {
      it(`keeps the room with ${keepers.join(" and ")}, the keeper's half, at every calculation of the hold, with ${northIds.join(" and ")} to the north`, () => {
        const seed = seedKeeping(room, ids, keepers);
        const others = ids.filter((id) => !keepers.includes(id));
        const reports = newReports();
        let state = formRoom(reports, ids, ORIGIN, START_MS);
        const splitMs = START_MS + 10_000;
        for (const id of ids) {
          const north = northIds.includes(id);
          const offset = id === "a" || id === "c" ? 0 : 10;
          report(
            reports,
            id,
            positionAt(north ? NORTH : SOUTH, offset, 90),
            splitMs,
          );
        }
        for (let atMs = splitMs; atMs < splitMs + HOLD_MS; atMs += 5_000) {
          state = step(state, reports, atMs, STARTING_ROOM_SETTINGS, seed);
          expect.soft([...state.holds.keys()].sort()).toEqual(others);
          expect.soft(state.holds.get(others[0] ?? "")?.destination).toEqual({
            kind: "newRoom",
          });
        }
        state = step(
          state,
          reports,
          splitMs + HOLD_MS,
          STARTING_ROOM_SETTINGS,
          seed,
        );
        const kept = roomOfUser(state, keepers[0] ?? "");
        expect(kept?.id).toBe(room);
        expect(kept?.beganAtMs).toBe(START_MS);
        expect(kept?.memberIds).toEqual(keepers);
        const other = roomOfUser(state, others[0] ?? "");
        expect(other?.id).toBe(`${String(START_MS)}-2`);
        expect(other?.memberIds).toEqual(others);
      });
    }
  }

  it("lets no part claim the room when it parts in three", () => {
    const nowMs = START_MS + 60_000;
    const six = ["a", "b", "c", "d", "e", "f"];
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: six },
    ]);
    for (const pair of [
      ["a", "b"],
      ["c", "d"],
      ["e", "f"],
    ]) {
      const seed = seedKeeping(room, six, pair);
      const reports = newReports();
      [NORTH, SOUTH, FAR_EAST].forEach((spot, i) => {
        report(reports, six[2 * i] ?? "", spot, nowMs);
        report(reports, six[2 * i + 1] ?? "", positionAt(spot, 10, 90), nowMs);
      });
      const next = step(state, reports, nowMs, STARTING_ROOM_SETTINGS, seed);
      for (const id of six) {
        expect.soft(next.holds.get(id)?.destination).toEqual({
          kind: "newRoom",
        });
      }
    }
  });

  it("lets a half whose other half is scattered claim nothing", () => {
    const seed = seedKeeping(room, ids, ["a", "b"]);
    const nowMs = START_MS + 60_000;
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ids },
    ]);
    const reports = newReports();
    report(reports, "a", NORTH, nowMs);
    report(reports, "b", positionAt(NORTH, 10, 90), nowMs);
    report(reports, "c", FAR_EAST, nowMs);
    report(reports, "d", FAR_WEST, nowMs);
    const next = step(state, reports, nowMs, STARTING_ROOM_SETTINGS, seed);
    expect(next.holds.get("a")?.destination).toEqual({ kind: "newRoom" });
    expect(next.holds.get("b")?.destination).toEqual({ kind: "newRoom" });
    expect(next.holds.get("c")?.destination).toEqual({ kind: "none" });
  });

  it("keeps the room with the keeper's half when the room's sleeping members stand in a third group", () => {
    // e and f have closed their apps and stand apart from both halves.
    const nowMs = START_MS + 300_000;
    const six = ["a", "b", "c", "d", "e", "f"];
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: six },
    ]);
    for (const keepers of [
      ["a", "b"],
      ["c", "d"],
    ]) {
      const seed = seedKeeping(room, ids, keepers);
      const reports = newReports();
      place(reports, ["a", "b"], NORTH, nowMs);
      place(reports, ["c", "d"], SOUTH, nowMs);
      place(reports, ["e", "f"], FAR_EAST, nowMs - 120_000);
      const next = step(state, reports, nowMs, STARTING_ROOM_SETTINGS, seed);
      expect([...next.liveIds].sort()).toEqual(ids);
      for (const id of keepers) {
        expect.soft(next.holds.has(id)).toBe(false);
      }
      for (const id of six.filter((each) => !keepers.includes(each))) {
        expect
          .soft(next.holds.get(id)?.destination)
          .toEqual({ kind: "newRoom" });
      }
    }
  });

  it("keeps an uneven split with the larger part, under a seed whose keeper is in the smaller", () => {
    const five = ["a", "b", "c", "d", "e"];
    const seed = seedKeeping(room, five, ["d", "e"]);
    const nowMs = START_MS + 60_000;
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: five },
    ]);
    const reports = newReports();
    place(reports, ["a", "b", "c"], NORTH, nowMs);
    place(reports, ["d", "e"], SOUTH, nowMs);
    const next = step(state, reports, nowMs, STARTING_ROOM_SETTINGS, seed);
    for (const id of ["a", "b", "c"]) {
      expect.soft(next.holds.has(id), id).toBe(false);
    }
    for (const id of ["d", "e"]) {
      expect
        .soft(next.holds.get(id)?.destination, id)
        .toEqual({ kind: "newRoom" });
    }
  });

  it("lets halves of one counted member claim nothing", () => {
    // b and d have closed their apps, so a and c are the counted members.
    const nowMs = START_MS + 300_000;
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ids },
    ]);
    for (const keeper of ["a", "c"]) {
      const seed = seedKeeping(room, ["a", "c"], [keeper]);
      const reports = newReports();
      report(reports, "a", NORTH, nowMs);
      report(reports, "b", positionAt(NORTH, 10, 90), nowMs - 120_000);
      report(reports, "c", SOUTH, nowMs);
      report(reports, "d", positionAt(SOUTH, 10, 90), nowMs - 120_000);
      const next = step(state, reports, nowMs, STARTING_ROOM_SETTINGS, seed);
      expect([...next.liveIds].sort()).toEqual(["a", "c"]);
      for (const id of ids) {
        expect.soft(next.holds.get(id)?.destination).toEqual({
          kind: "newRoom",
        });
      }
    }
  });

  it("refuses a seed that is not a whole number, 0 or more", () => {
    const reports = newReports();
    report(reports, "a", ORIGIN, START_MS);
    for (const seed of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() =>
        step(
          initialRoomState(),
          reports,
          START_MS,
          STARTING_ROOM_SETTINGS,
          seed,
        ),
      ).toThrow(InvalidParameterError);
    }
    expect(() =>
      step(initialRoomState(), reports, START_MS, STARTING_ROOM_SETTINGS, 7),
    ).not.toThrow();
  });
});

/** Puts each of `ids` in a row at `at`, reporting at `atMs`. */
function place(
  reports: Reports,
  ids: readonly string[],
  at: Position,
  atMs: number,
): void {
  row(at, ids.length).forEach((position, i) => {
    report(reports, ids[i] ?? "", position, atMs);
  });
}

/** The change `userId` is told at a calculation, or `null` for none. */
function changeOf(result: RoomStepResult, userId: string): RoomChange | null {
  return result.changes.find((each) => each.userId === userId)?.change ?? null;
}

describe("advanceRooms: a merge", () => {
  const older = `${String(START_MS)}-1`;
  const younger = `${String(START_MS)}-2`;
  /** An older room of h and i at `ORIGIN`, and a younger room of `youngerIds`. */
  function twoRooms(youngerIds: readonly string[]): RoomStepState {
    return stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["h", "i"] },
      { counter: 2, beganAtMs: START_MS + 10_000, memberIds: youngerIds },
    ]);
  }
  const t0 = START_MS + 60_000;

  it("crosses a whole younger room into an older one as merged, and tells the older room who joined", () => {
    const reports = newReports();
    place(reports, ["h", "i", "a", "b", "c"], ORIGIN, t0);
    let state = twoRooms(["a", "b", "c"]);
    state = step(state, reports, t0);
    expect(state.holds.get("a")).toEqual({
      destination: { kind: "room", roomId: older },
      startedAtMs: t0,
      isMergeKept: false,
      isForWidth: false,
    });
    refresh(reports, t0 + HOLD_MS);
    const result = stepResult(state, reports, t0 + HOLD_MS);
    for (const id of ["a", "b", "c"]) {
      expect.soft(changeOf(result, id)).toEqual({
        kind: "merged",
        roomId: older,
        fromRoomId: younger,
      });
    }
    for (const id of ["h", "i"]) {
      expect.soft(changeOf(result, id)).toMatchObject({
        kind: "members",
        arrivedIds: ["a", "b", "c"],
        joined: [{ fromRoomId: younger, count: 3 }],
      });
    }
    // One array is handed to every member of the room, so it is frozen.
    const told = changeOf(result, "h");
    expect(told?.kind === "members" && Object.isFrozen(told.joined)).toBe(true);
  });

  it("merges at once with a ROOM_HOLD of 0", () => {
    const settings: RoomSettings = { ...STARTING_ROOM_SETTINGS, roomHoldMs: 0 };
    const reports = newReports();
    place(reports, ["h", "i", "a", "b"], ORIGIN, t0);
    const result = stepResult(twoRooms(["a", "b"]), reports, t0, settings);
    expect(changeOf(result, "a")).toEqual({
      kind: "merged",
      roomId: older,
      fromRoomId: younger,
    });
    expect(changeOf(result, "h")).toMatchObject({
      joined: [{ fromRoomId: younger, count: 2 }],
    });
  });

  it("moves one person who walks alone into another room, and tells that room nobody joined", () => {
    const reports = newReports();
    place(reports, ["h", "i", "a"], ORIGIN, t0);
    place(reports, ["b", "c"], NORTH, t0);
    let state = step(twoRooms(["a", "b", "c"]), reports, t0);
    refresh(reports, t0 + HOLD_MS);
    const result = stepResult(state, reports, t0 + HOLD_MS);
    expect(changeOf(result, "a")).toEqual({ kind: "entered", roomId: older });
    expect(changeOf(result, "h")).toMatchObject({
      arrivedIds: ["a"],
      joined: [],
    });
    state = result.state;
    expect(roomIdOf(state, "b")).toBe(younger);
  });

  it("moves one member of a room in a group, though they are all of its counted members", () => {
    const reports = newReports();
    place(reports, ["h", "i", "a"], ORIGIN, t0);
    place(reports, ["b", "c"], NORTH, t0 - 120_000);
    const state = step(twoRooms(["a", "b", "c"]), reports, t0);
    expect([...state.liveIds].sort()).toEqual(["a", "h", "i"]);
    report(reports, "a", ORIGIN, t0 + HOLD_MS);
    report(reports, "h", ORIGIN, t0 + HOLD_MS);
    report(reports, "i", positionAt(ORIGIN, 10, 90), t0 + HOLD_MS);
    const result = stepResult(state, reports, t0 + HOLD_MS);
    expect(changeOf(result, "a")).toEqual({ kind: "entered", roomId: older });
    expect(changeOf(result, "h")).toMatchObject({ joined: [] });
  });

  it("merges two or more members of a room in a group, though only one of them is live", () => {
    // An older room comes to a room of three where two have the app closed.
    const reports = newReports();
    place(reports, ["a", "b", "c"], ORIGIN, t0 - 120_000);
    report(reports, "a", ORIGIN, t0);
    place(reports, ["h", "i"], positionAt(ORIGIN, 30, 90), t0);
    const state = step(twoRooms(["a", "b", "c"]), reports, t0);
    expect([...state.liveIds].sort()).toEqual(["a", "h", "i"]);
    for (const id of ["h", "i", "a"]) {
      report(
        reports,
        id,
        reports.byUser.get(id)?.position ?? ORIGIN,
        t0 + HOLD_MS,
      );
    }
    const result = stepResult(state, reports, t0 + HOLD_MS);
    for (const id of ["a", "b", "c"]) {
      expect.soft(changeOf(result, id)).toEqual({
        kind: "merged",
        roomId: older,
        fromRoomId: younger,
      });
    }
    expect(changeOf(result, "h")).toMatchObject({
      joined: [{ fromRoomId: younger, count: 3 }],
    });
  });

  for (const keeperWalks of [true, false]) {
    it(`${keeperWalks ? "merges" : "moves"} an exact half that walks into an older room when the keeper is ${keeperWalks ? "among the walkers" : "among those who stayed"}`, () => {
      const four = ["a", "b", "c", "d"];
      const seed = seedKeeping(
        younger,
        four,
        keeperWalks ? ["a", "b"] : ["c", "d"],
      );
      const reports = newReports();
      place(reports, ["h", "i", "a", "b"], ORIGIN, t0);
      place(reports, ["c", "d"], NORTH, t0);
      const state = step(
        twoRooms(four),
        reports,
        t0,
        STARTING_ROOM_SETTINGS,
        seed,
      );
      refresh(reports, t0 + HOLD_MS);
      const result = stepResult(
        state,
        reports,
        t0 + HOLD_MS,
        STARTING_ROOM_SETTINGS,
        seed,
      );
      if (keeperWalks) {
        expect.soft(changeOf(result, "a")).toEqual({
          kind: "merged",
          roomId: older,
          fromRoomId: younger,
        });
        expect.soft(changeOf(result, "c")).toMatchObject({ kind: "entered" });
        expect
          .soft(result.state.rooms.map((room) => room.id))
          .not.toContain(younger);
      } else {
        expect
          .soft(changeOf(result, "a"))
          .toEqual({ kind: "entered", roomId: older });
        expect.soft(changeOf(result, "c")).toMatchObject({
          kind: "members",
          roomId: younger,
          leftIds: ["a", "b"],
        });
      }
    });
  }

  it("merges the people of a younger room that the keeper's exact half walks into, and moves the half that stayed", () => {
    const four = ["a", "b", "c", "d"];
    const room4 = `${String(START_MS)}-1`;
    const youngRoom = `${String(START_MS)}-2`;
    const seed = seedKeeping(room4, four, ["a", "b"]);
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: four },
      { counter: 2, beganAtMs: START_MS + 10_000, memberIds: ["j", "k"] },
    ]);
    const reports = newReports();
    place(reports, ["j", "k", "a", "b"], ORIGIN, t0);
    place(reports, ["c", "d"], NORTH, t0);
    const held = step(state, reports, t0, STARTING_ROOM_SETTINGS, seed);
    refresh(reports, t0 + HOLD_MS);
    const result = stepResult(
      held,
      reports,
      t0 + HOLD_MS,
      STARTING_ROOM_SETTINGS,
      seed,
    );
    for (const id of ["j", "k"]) {
      expect.soft(changeOf(result, id), id).toEqual({
        kind: "merged",
        roomId: room4,
        fromRoomId: youngRoom,
      });
    }
    expect.soft(changeOf(result, "a")).toMatchObject({
      kind: "members",
      roomId: room4,
      arrivedIds: ["j", "k"],
      leftIds: ["c", "d"],
      joined: [{ fromRoomId: youngRoom, count: 2 }],
    });
    for (const id of ["c", "d"]) {
      const change = changeOf(result, id);
      expect.soft(change?.kind, id).toBe("entered");
      expect
        .soft(change?.kind === "entered" ? change.roomId : null)
        .not.toBe(room4);
    }
  });

  it("keeps a tag only for a crossing out of the member's own room", () => {
    // Rooms Y and Z both walk to the older O; Y's people cross first.
    const roomY = `${String(START_MS)}-2`;
    const t1 = t0 + 20_000;
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["h", "i"] },
      { counter: 2, beganAtMs: START_MS + 10_000, memberIds: ["a", "b"] },
      { counter: 3, beganAtMs: START_MS + 20_000, memberIds: ["p", "q", "r"] },
    ]);
    const reports = newReports();
    place(reports, ["h", "i", "a", "b"], ORIGIN, t0);
    place(reports, ["p", "q", "r"], FAR_EAST, t0);
    let next = step(state, reports, t0);
    refresh(reports, t1);
    place(reports, ["p", "q", "r"], positionAt(ORIGIN, 40, 90), t1);
    next = step(next, reports, t1);
    refresh(reports, t0 + HOLD_MS);
    const yCrosses = stepResult(next, reports, t0 + HOLD_MS);
    expect(changeOf(yCrosses, "a")).toMatchObject({
      kind: "merged",
      fromRoomId: roomY,
    });
    // Nobody of Z has crossed: their holds keep no tag.
    for (const id of ["p", "q", "r"]) {
      expect.soft(yCrosses.state.holds.get(id)?.isMergeKept, id).toBe(false);
    }
    // q and r turn back; p goes on alone and is moved.
    const backMs = t0 + HOLD_MS + 5_000;
    refresh(reports, backMs);
    place(reports, ["q", "r"], FAR_EAST, backMs);
    next = step(yCrosses.state, reports, backMs);
    refresh(reports, t1 + HOLD_MS);
    const pGoes = stepResult(next, reports, t1 + HOLD_MS);
    expect(changeOf(pGoes, "p")).toEqual({
      kind: "entered",
      roomId: `${String(START_MS)}-1`,
    });
  });

  it("keeps the tag on a member still held once a fellow has crossed, and not before", () => {
    const t1 = t0 + 10_000;
    const reports = newReports();
    place(reports, ["h", "i", "a", "b"], ORIGIN, t0);
    report(reports, "c", FAR_EAST, t0);
    let state = step(twoRooms(["a", "b", "c"]), reports, t0);
    // c follows a calculation later.
    report(reports, "c", positionAt(ORIGIN, 40, 90), t1);
    state = step(state, reports, t1);
    expect(state.holds.get("c")).toEqual({
      destination: { kind: "room", roomId: older },
      startedAtMs: t1,
      isMergeKept: false,
      isForWidth: false,
    });
    refresh(reports, t0 + HOLD_MS - 5_000);
    state = step(state, reports, t0 + HOLD_MS - 5_000);
    expect(state.holds.get("c")?.isMergeKept).toBe(false);

    const first = stepResult(state, reports, t0 + HOLD_MS);
    expect(changeOf(first, "a")).toMatchObject({ kind: "merged" });
    expect(changeOf(first, "b")).toMatchObject({ kind: "merged" });
    expect(first.state.holds.get("c")).toEqual({
      destination: { kind: "room", roomId: older },
      startedAtMs: t1,
      isMergeKept: true,
      isForWidth: false,
    });
    // The two who crossed, and the one held whose tag is kept.
    expect(changeOf(first, "h")).toMatchObject({
      joined: [{ fromRoomId: younger, count: 3 }],
    });
    expect(changeOf(first, "c")).toMatchObject({
      kind: "members",
      roomId: younger,
      leftIds: ["a", "b"],
      joined: [],
    });

    refresh(reports, t1 + HOLD_MS);
    const second = stepResult(first.state, reports, t1 + HOLD_MS);
    // Alone in the room left, c is merged by the kept tag.
    expect(changeOf(second, "c")).toEqual({
      kind: "merged",
      roomId: older,
      fromRoomId: younger,
    });
    expect(changeOf(second, "h")).toMatchObject({
      arrivedIds: ["c"],
      joined: [{ fromRoomId: younger, count: 1 }],
    });
  });

  it("drops a kept tag when the destination changes", () => {
    const t1 = t0 + 10_000;
    const reports = newReports();
    place(reports, ["h", "i", "a", "b"], ORIGIN, t0);
    report(reports, "c", FAR_EAST, t0);
    let state = step(twoRooms(["a", "b", "c"]), reports, t0);
    report(reports, "c", positionAt(ORIGIN, 40, 90), t1);
    state = step(state, reports, t1);
    refresh(reports, t0 + HOLD_MS);
    state = step(state, reports, t0 + HOLD_MS);
    expect(state.holds.get("c")?.isMergeKept).toBe(true);

    // c steps away out of reach and comes back.
    const awayMs = t0 + HOLD_MS + 5_000;
    report(reports, "c", FAR_EAST, awayMs);
    state = step(state, reports, awayMs);
    expect(state.holds.get("c")).toEqual({
      destination: { kind: "none" },
      startedAtMs: awayMs,
      isMergeKept: false,
      isForWidth: false,
    });
    const backMs = awayMs + 5_000;
    refresh(reports, backMs);
    report(reports, "c", positionAt(ORIGIN, 40, 90), backMs);
    state = step(state, reports, backMs);
    expect(state.holds.get("c")?.isMergeKept).toBe(false);
    refresh(reports, backMs + HOLD_MS);
    const result = stepResult(state, reports, backMs + HOLD_MS);
    expect(changeOf(result, "c")).toEqual({ kind: "entered", roomId: older });
  });

  it("moves the one who goes on when the others turn back before anyone has crossed", () => {
    const reports = newReports();
    const five = ["a", "b", "c", "d", "e"];
    place(reports, ["h", "i", "a", "b", "c"], ORIGIN, t0);
    place(reports, ["d", "e"], NORTH, t0);
    let state = step(twoRooms(five), reports, t0);
    for (const id of ["a", "b", "c"]) {
      expect(state.holds.get(id)?.destination).toEqual({
        kind: "room",
        roomId: older,
      });
    }
    // b and c turn back to d and e.
    const backMs = t0 + 20_000;
    refresh(reports, backMs);
    report(reports, "b", positionAt(NORTH, 20, 90), backMs);
    report(reports, "c", positionAt(NORTH, 30, 90), backMs);
    state = step(state, reports, backMs);
    expect(state.holds.has("b")).toBe(false);
    expect(state.holds.get("a")?.isMergeKept).toBe(false);
    refresh(reports, t0 + HOLD_MS);
    const result = stepResult(state, reports, t0 + HOLD_MS);
    expect(changeOf(result, "a")).toEqual({ kind: "entered", roomId: older });
    expect(changeOf(result, "h")).toMatchObject({ joined: [] });
  });

  it("merges the people already in a younger room that most of an older room walks into", () => {
    const reports = newReports();
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["a", "b", "c", "d", "e"] },
      { counter: 2, beganAtMs: START_MS + 10_000, memberIds: ["j", "k"] },
    ]);
    place(reports, ["a", "b", "c", "j", "k"], ORIGIN, t0);
    place(reports, ["d", "e"], NORTH, t0);
    const held = step(state, reports, t0);
    refresh(reports, t0 + HOLD_MS);
    const result = stepResult(held, reports, t0 + HOLD_MS);
    for (const id of ["j", "k"]) {
      expect.soft(changeOf(result, id)).toEqual({
        kind: "merged",
        roomId: older,
        fromRoomId: younger,
      });
    }
    // The two left behind start a room of their own.
    expect.soft(changeOf(result, "d")).toMatchObject({ kind: "entered" });
    expect.soft(changeOf(result, "a")).toMatchObject({
      kind: "members",
      arrivedIds: ["j", "k"],
      leftIds: ["d", "e"],
      joined: [{ fromRoomId: younger, count: 2 }],
    });
  });

  it("tells the oldest room of three of both rooms that joined it, in room-id order", () => {
    const reports = newReports();
    const state = stateWith([
      { counter: 1, beganAtMs: START_MS, memberIds: ["h", "i"] },
      // Room 9's ids sort after room 10's, so crossers noted in id order come room 10 first.
      { counter: 9, beganAtMs: START_MS + 10_000, memberIds: ["x", "y"] },
      { counter: 10, beganAtMs: START_MS + 20_000, memberIds: ["c", "d", "e"] },
    ]);
    place(reports, ["e", "d", "c", "y", "x", "i", "h"], ORIGIN, t0);
    const held = step(state, reports, t0);
    refresh(reports, t0 + HOLD_MS);
    const result = stepResult(held, reports, t0 + HOLD_MS);
    expect(changeOf(result, "h")).toMatchObject({
      joined: [
        { fromRoomId: `${String(START_MS)}-9`, count: 2 },
        { fromRoomId: `${String(START_MS)}-10`, count: 3 },
      ],
    });
  });
});

describe("needsCalculation (rule 5's skip)", () => {
  function input(reports: Reports, nowMs: number) {
    return {
      nowMs,
      serverStartMs: START_MS,
      evenSplitSeed: SEED,
      reports: allReports(reports),
      settings: STARTING_ROOM_SETTINGS,
    };
  }

  it("is false when nothing changed, and true when a report arrived", () => {
    const reports = newReports();
    const state = formRoom(reports, ["a", "b"], ORIGIN, START_MS);
    expect(needsCalculation(state, input(reports, START_MS + 5_000))).toBe(
      false,
    );
    report(reports, "a", ORIGIN, START_MS + 6_000);
    expect(needsCalculation(state, input(reports, START_MS + 10_000))).toBe(
      true,
    );
  });

  it("is true when somebody stopped being live", () => {
    const reports = newReports();
    const state = formRoom(reports, ["a", "b"], ORIGIN, START_MS);
    const liveMs = START_MS + STARTING_ROOM_SETTINGS.liveWindowMs;
    expect(needsCalculation(state, input(reports, liveMs))).toBe(false);
    expect(needsCalculation(state, input(reports, liveMs + 1))).toBe(true);
  });

  it("is true when somebody stopped being eligible", () => {
    const reports = newReports();
    let state = formRoom(reports, ["a", "b"], ORIGIN, START_MS);
    state = step(state, reports, START_MS + 120_000);
    expect(state.liveIds.size).toBe(0);
    const activeMs = START_MS + STARTING_ROOM_SETTINGS.activeWindowMs;
    expect(needsCalculation(state, input(reports, activeMs))).toBe(false);
    expect(needsCalculation(state, input(reports, activeMs + 1))).toBe(true);
  });

  it("is true while a hold is running", () => {
    const reports = newReports();
    let state = formRoom(reports, ["a", "b", "c"], ORIGIN, START_MS);
    report(reports, "c", NORTH, START_MS + 1_000);
    state = step(state, reports, START_MS + 5_000);
    expect(state.holds.size).toBe(1);
    expect(needsCalculation(state, input(reports, START_MS + 10_000))).toBe(
      true,
    );
  });
});
