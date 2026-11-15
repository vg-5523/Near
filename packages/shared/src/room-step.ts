/**
 * Rule 6 of `docs/specs/002-core-loop.md` as pure code: one calculation, which
 * turns the groups of spec 001 into lasting rooms, and the test of rule 5's
 * skip.
 *
 * `advanceRooms` takes what lasts between calculations (the rooms, the holds,
 * the next room counter, and who was eligible and live at the last
 * calculation) and the newest report of every user, and does steps 6a to 6f in
 * the spec's order. It returns the new state and, per user whose situation
 * changed, what step 6g must tell them. It speaks only in user ids and room
 * ids: nicknames, member keys and connections are the server's.
 *
 * Pure: it reads no clock and uses no randomness. Every sort of user ids uses
 * `compareUserIds`. A room id is `<serverStartMs>-<counter>`, and "lower id"
 * compares counters as numbers.
 *
 * Owns: rooms, holds, claims, destinations and what changed.
 * Delegates: who is eligible and which groups exist, to spec 001's
 * `eligibleUsers` and `formGroups`.
 * Invariants: a user is a member of at most one room. A hold exists only for a
 * user who is in a room. No error thrown here carries a user id in its message.
 */

import { BrokenInvariantError } from "./broken-invariant.ts";
import { evenSplitKeeper, evenSplitScore } from "./even-split.ts";
import {
  eligibleUsers,
  type EligibleUser,
  type PositionReport,
} from "./eligibility.ts";
import {
  formGroups,
  type GroupParameters,
  type RoomsNow,
  STARTING_GROUP_PARAMETERS,
} from "./groups.ts";
import { InvalidParameterError, describeValue } from "./refusal.ts";
import { compareUserIds } from "./user-order.ts";

/** The settings one calculation runs with. */
export interface RoomSettings {
  /** `ACTIVE_WINDOW`: how recent a user's newest report must be for them to be eligible. */
  readonly activeWindowMs: number;
  /** `LIVE_WINDOW`: how recent a user's newest report must be for them to be live. */
  readonly liveWindowMs: number;
  /** `ROOM_HOLD`: how long a change of room must last before it happens. */
  readonly roomHoldMs: number;
  /** Spec 001's four parameters. */
  readonly groupParameters: GroupParameters;
}

/** The starting values of the settings, from specs 001 and 002. */
export const STARTING_ROOM_SETTINGS: RoomSettings = Object.freeze({
  activeWindowMs: 30 * 60_000,
  liveWindowMs: 60_000,
  roomHoldMs: 60_000,
  groupParameters: STARTING_GROUP_PARAMETERS,
});

/**
 * A user's newest report, as the step reads it.
 *
 * `sequence` rises with every report the server receives. It is read only to
 * tell whether a report arrived since the last calculation, never to decide a
 * room, so the order reports arrive in does not change the rooms.
 */
export interface RoomReport extends PositionReport {
  readonly sequence: number;
}

/** A lasting room. */
export interface RoomRecord {
  /** `<serverStartMs>-<counter>`. */
  readonly id: string;
  readonly counter: number;
  readonly beganAtMs: number;
  /** The members' user ids, in `compareUserIds` order. */
  readonly memberIds: readonly string[];
}

/** Where a user's group says they should be (step 6d). */
export type Destination =
  | { readonly kind: "room"; readonly roomId: string }
  | { readonly kind: "newRoom" }
  | { readonly kind: "none" };

/** A user held in their room while their destination is elsewhere (step 6e). */
export interface Hold {
  readonly destination: Destination;
  /** The `nowMs` of the calculation where this destination first appeared. */
  readonly startedAtMs: number;
  /**
   * Whether a fellow member of the user's room crossed into this hold's
   * destination by a merge while this hold was tagged. The user then crosses
   * by a merge whatever the claim says by then. False unless the destination
   * is a room.
   */
  readonly isMergeKept: boolean;
  /**
   * Whether the user is out for width at this calculation
   * (`outForWidthUserIds`). Such a hold keeps its start for as long as it
   * lasts, whatever the destination, and its user leaves when free.
   */
  readonly isForWidth: boolean;
}

/** Everything that lasts from one calculation to the next, and nothing else. */
export interface RoomStepState {
  /** The rooms, in counter order. */
  readonly rooms: readonly RoomRecord[];
  /** Each held user's hold, by user id. */
  readonly holds: ReadonlyMap<string, Hold>;
  /** The counter the next room to begin is given. */
  readonly nextCounter: number;
  /** Who was eligible at the last calculation. */
  readonly eligibleIds: ReadonlySet<string>;
  /** Who was live at the last calculation. */
  readonly liveIds: ReadonlySet<string>;
  /** The highest report `sequence` the last calculation read; `-1` before any. */
  readonly lastSequence: number;
}

/** What one calculation is given. */
export interface RoomStepInput {
  readonly nowMs: number;
  readonly serverStartMs: number;
  /** A whole number, 0 or more, the same for the server's whole run and never sent to a phone. It decides which half keeps an evenly split room (`evenSplitKeeper`). */
  readonly evenSplitSeed: number;
  /** The newest report of every user the server knows, one each. */
  readonly reports: readonly RoomReport[];
  readonly settings: RoomSettings;
}

/** A room whose members are crossing into another by a merge. */
export interface JoinedRoomChange {
  readonly fromRoomId: string;
  /** Its members who crossed at this calculation, plus those still in it whose hold for the same room has the tag kept. */
  readonly count: number;
}

/** What changed for one user at a calculation, as step 6g tells it. */
export type RoomChange =
  | { readonly kind: "entered"; readonly roomId: string }
  | {
      /** The user crossed into `roomId` by a merge, out of `fromRoomId`, and keeps their conversation. */
      readonly kind: "merged";
      readonly roomId: string;
      readonly fromRoomId: string;
    }
  | { readonly kind: "left" }
  | {
      readonly kind: "members";
      readonly roomId: string;
      /** User ids that arrived in the room, in `compareUserIds` order. */
      readonly arrivedIds: readonly string[];
      /** User ids that left the room, in `compareUserIds` order. */
      readonly leftIds: readonly string[];
      /** The rooms with a member who crossed into this one by a merge at this calculation, in room-id order (by counter, as a number). */
      readonly joined: readonly JoinedRoomChange[];
    };

/** One user's change. */
export interface UserRoomChange {
  readonly userId: string;
  readonly change: RoomChange;
}

/** The result of one calculation. */
export interface RoomStepResult {
  readonly state: RoomStepState;
  /** The users whose situation changed, in `compareUserIds` order. */
  readonly changes: readonly UserRoomChange[];
}

/** The state before the first calculation: no rooms, nobody eligible or live. */
export function initialRoomState(): RoomStepState {
  const state: RoomStepState = {
    rooms: [],
    holds: new Map<string, Hold>(),
    nextCounter: 1,
    eligibleIds: new Set<string>(),
    liveIds: new Set<string>(),
    lastSequence: -1,
  };
  return Object.freeze(state);
}

/**
 * Checks every setting a calculation runs with.
 *
 * @throws InvalidParameterError naming the first setting outside its valid range.
 */
export function checkRoomSettings(settings: RoomSettings): void {
  // Spec 001's calculations check their own parameters before reading any input.
  eligibleUsers([], 0, settings.activeWindowMs);
  formGroups([], settings.groupParameters);
  if (!Number.isFinite(settings.liveWindowMs) || settings.liveWindowMs <= 0) {
    throw new InvalidParameterError(
      "LIVE_WINDOW",
      `LIVE_WINDOW must be a number of milliseconds above 0 (got ${describeValue(settings.liveWindowMs)}).`,
    );
  }
  if (!Number.isFinite(settings.roomHoldMs) || settings.roomHoldMs < 0) {
    throw new InvalidParameterError(
      "ROOM_HOLD",
      `ROOM_HOLD must be a number of milliseconds, 0 or more (got ${describeValue(settings.roomHoldMs)}).`,
    );
  }
}

/** The ids among `users`. */
function idsOf(users: readonly EligibleUser[]): Set<string> {
  return new Set(users.map((user) => user.userId));
}

/** The users eligible at `nowMs`: spec 001's calculation 1, the one comparison that decides it. */
function eligibleAt(input: RoomStepInput): readonly EligibleUser[] {
  return eligibleUsers(
    input.reports,
    input.nowMs,
    input.settings.activeWindowMs,
  );
}

/** The ids of the users live at `nowMs`: the same comparison as eligibility, with `LIVE_WINDOW`. */
function liveIdsAt(input: RoomStepInput): Set<string> {
  return idsOf(
    eligibleUsers(input.reports, input.nowMs, input.settings.liveWindowMs),
  );
}

function highestSequence(reports: readonly RoomReport[]): number {
  let highest = -1;
  for (const report of reports) {
    highest = Math.max(highest, report.sequence);
  }
  return highest;
}

function sameSet(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  if (a.size !== b.size) {
    return false;
  }
  for (const item of a) {
    if (!b.has(item)) {
      return false;
    }
  }
  return true;
}

/**
 * Whether a calculation at `input.nowMs` has anything to do (rule 5): a report
 * arrived since the last one, the eligible or the live users would differ, or a
 * hold is running. A tick for which this is false is skipped.
 *
 * Its caller has checked the settings with `checkRoomSettings`; this does not.
 */
export function needsCalculation(
  state: RoomStepState,
  input: RoomStepInput,
): boolean {
  return (
    highestSequence(input.reports) > state.lastSequence ||
    state.holds.size > 0 ||
    !sameSet(idsOf(eligibleAt(input)), state.eligibleIds) ||
    !sameSet(liveIdsAt(input), state.liveIds)
  );
}

/** Whether two destinations are the same; every "a new room" is the same destination. */
function sameDestination(a: Destination, b: Destination): boolean {
  if (a.kind === "room" && b.kind === "room") {
    return a.roomId === b.roomId;
  }
  return a.kind === b.kind;
}

/** A room while a calculation changes it. */
interface WorkingRoom {
  readonly id: string;
  readonly counter: number;
  readonly beganAtMs: number;
  readonly memberIds: Set<string>;
}

/** The rooms while a calculation changes them, and each user's room id. */
interface WorkingRooms {
  readonly byId: Map<string, WorkingRoom>;
  readonly roomIdOf: Map<string, string>;
}

function workingRooms(records: readonly RoomRecord[]): WorkingRooms {
  const rooms: WorkingRooms = { byId: new Map(), roomIdOf: new Map() };
  for (const record of records) {
    rooms.byId.set(record.id, {
      ...record,
      memberIds: new Set(record.memberIds),
    });
    for (const userId of record.memberIds) {
      rooms.roomIdOf.set(userId, record.id);
    }
  }
  return rooms;
}

/** The working room with this id. */
function roomById(rooms: WorkingRooms, roomId: string): WorkingRoom {
  const room = rooms.byId.get(roomId);
  if (room === undefined) {
    throw new BrokenInvariantError(
      "A room id names no room of this calculation.",
    );
  }
  return room;
}

function leaveRoom(rooms: WorkingRooms, userId: string): void {
  const roomId = rooms.roomIdOf.get(userId);
  if (roomId !== undefined) {
    roomById(rooms, roomId).memberIds.delete(userId);
    rooms.roomIdOf.delete(userId);
  }
}

function joinRoom(rooms: WorkingRooms, userId: string, roomId: string): void {
  const room = roomById(rooms, roomId);
  leaveRoom(rooms, userId);
  room.memberIds.add(userId);
  rooms.roomIdOf.set(userId, roomId);
}

/**
 * Who a calculation's claims count: the live users, and those out for width,
 * who are left out of every count of the room they are in, with each room's
 * live members not left out.
 */
interface Counting {
  readonly liveIds: ReadonlySet<string>;
  readonly leftOutIds: ReadonlySet<string>;
  readonly liveCountOf: ReadonlyMap<string, number>;
}

/** Whether `userId`, a member of `roomId`, is one of its counted members. */
function isCounted(
  counting: Counting,
  userId: string,
  roomId: string,
): boolean {
  return (
    !counting.leftOutIds.has(userId) &&
    (counting.liveIds.has(userId) ||
      (counting.liveCountOf.get(roomId) ?? 0) === 0)
  );
}

/**
 * Each group's counted share of every room it holds a member of, for step 6c:
 * by group index, then by room id. Counted members are a room's live members,
 * or all of them if none is live, those out for width left out both times.
 */
function sharesOf(
  groups: readonly (readonly string[])[],
  rooms: WorkingRooms,
  counting: Counting,
): Map<string, number>[] {
  return groups.map((groupIds) =>
    countByRoom(groupIds, rooms, (userId, roomId) =>
      isCounted(counting, userId, roomId),
    ),
  );
}

/** How many of `groupIds` are in each room, counting only those for whom `counts` is true. */
function countByRoom(
  groupIds: readonly string[],
  rooms: WorkingRooms,
  counts: (userId: string, roomId: string) => boolean,
): Map<string, number> {
  const byRoom = new Map<string, number>();
  for (const userId of groupIds) {
    const roomId = rooms.roomIdOf.get(userId);
    if (roomId !== undefined) {
      byRoom.set(
        roomId,
        (byRoom.get(roomId) ?? 0) + (counts(userId, roomId) ? 1 : 0),
      );
    }
  }
  return byRoom;
}

/** How many counted members `room` has: its live members, or all its members if none is live, those out for width left out. */
function countedSizeOf(room: WorkingRoom, counting: Counting): number {
  const liveCount = counting.liveCountOf.get(room.id) ?? 0;
  if (liveCount > 0) {
    return liveCount;
  }
  let count = 0;
  for (const userId of room.memberIds) {
    if (!counting.leftOutIds.has(userId)) {
      count += 1;
    }
  }
  return count;
}

/**
 * The fewest counted members each half of an even split must hold for the
 * split to be drawn: halves of one claim nothing (spec 002 rule 6c).
 */
const MIN_HALF_COUNTED = 2;

/**
 * For each room parted into two exact halves of at least two counted members
 * each, the index of the group holding its keeper (`evenSplitKeeper`). Worked
 * out once per room, before any group's claim, so both halves agree.
 */
function evenSplitKeepers(
  groups: readonly (readonly string[])[],
  shares: readonly ReadonlyMap<string, number>[],
  rooms: WorkingRooms,
  counting: Counting,
  seed: number,
): Map<string, number> {
  const halvesOf = new Map<string, number[]>();
  shares.forEach((groupShares, index) => {
    for (const [roomId, counted] of groupShares) {
      const countedSize = countedSizeOf(roomById(rooms, roomId), counting);
      if (counted >= MIN_HALF_COUNTED && 2 * counted === countedSize) {
        halvesOf.set(roomId, [...(halvesOf.get(roomId) ?? []), index]);
      }
    }
  });
  const keepers = new Map<string, number>();
  for (const [roomId, halves] of halvesOf) {
    if (halves.length !== 2) {
      continue;
    }
    const room = roomById(rooms, roomId);
    const countedIds = [...room.memberIds].filter((userId) =>
      isCounted(counting, userId, roomId),
    );
    const keeper = evenSplitKeeper(seed, roomId, countedIds);
    const keeperGroup = halves.find(
      (index) => keeper !== null && (groups[index] ?? []).includes(keeper),
    );
    if (keeperGroup !== undefined) {
      keepers.set(roomId, keeperGroup);
    }
  }
  return keepers;
}

/**
 * Step 6c for one group: the rooms it may claim, and the one it claims, or
 * `null` when it is marked for a new room.
 *
 * A group may claim a room when it holds more than half of the room's counted
 * members, or when it is the keeper's half of an even split. Of those it claims
 * the one that began earliest, then the lower counter; whether anyone in a
 * room is live does not rank it.
 */
function claimFor(
  index: number,
  shares: ReadonlyMap<string, number>,
  rooms: WorkingRooms,
  counting: Counting,
  keepers: ReadonlyMap<string, number>,
): { claimed: WorkingRoom | null; claimable: ReadonlySet<string> } {
  const claimable = new Set<string>();
  let best: WorkingRoom | null = null;
  for (const [roomId, counted] of shares) {
    const room = roomById(rooms, roomId);
    const isMajority = 2 * counted > countedSizeOf(room, counting);
    if (!isMajority && keepers.get(roomId) !== index) {
      continue;
    }
    claimable.add(roomId);
    if (
      best === null ||
      room.beganAtMs < best.beganAtMs ||
      (room.beganAtMs === best.beganAtMs && room.counter < best.counter)
    ) {
      best = room;
    }
  }
  return { claimed: best, claimable };
}

/** Each room's live members, those out for width (`leftOutIds`) left out. */
function liveCounts(
  rooms: WorkingRooms,
  liveIds: ReadonlySet<string>,
  leftOutIds: ReadonlySet<string>,
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const room of rooms.byId.values()) {
    let count = 0;
    for (const userId of room.memberIds) {
      if (liveIds.has(userId) && !leftOutIds.has(userId)) {
        count += 1;
      }
    }
    counts.set(room.id, count);
  }
  return counts;
}

/** A group as step 6e reads it: its members' ids, and whether it is marked for a new room. */
interface PlacedGroup {
  readonly memberIds: readonly string[];
  readonly isMarked: boolean;
}

/**
 * The fewest members of one room, live or not, who must stand in a group for
 * them to cross by a merge: one person alone is moved, never merged (spec 002
 * rule 6c).
 */
const MIN_MERGING_MEMBERS = 2;

/** What steps 6b to 6d give step 6e. */
interface Placed {
  readonly groups: readonly PlacedGroup[];
  readonly destinations: ReadonlyMap<string, Destination>;
  /** The users tagged at this calculation: they cross by a merge if freed now. */
  readonly mergingIds: ReadonlySet<string>;
  /** The users out for width at this calculation (spec 001's `outForWidthUserIds`). */
  readonly outForWidthIds: ReadonlySet<string>;
}

/**
 * What calculation 2 is told of the rooms after the timed out have left: each
 * member's room rank in `claimFor`'s order, who is held, for width and at all,
 * among those still in a room, who is live, and each member's draw score.
 */
function roomsNow(
  rooms: WorkingRooms,
  holds: ReadonlyMap<string, Hold>,
  liveIds: ReadonlySet<string>,
  seed: number,
): RoomsNow {
  const roomRankOf = new Map<string, number>();
  const drawScoreOf = new Map<string, number>();
  [...rooms.byId.values()]
    .sort((a, b) => a.beganAtMs - b.beganAtMs || a.counter - b.counter)
    .forEach((room, rank) => {
      for (const userId of room.memberIds) {
        roomRankOf.set(userId, rank);
        drawScoreOf.set(userId, evenSplitScore(seed, room.id, userId));
      }
    });
  const heldForWidthIds = new Set<string>();
  const heldIds = new Set<string>();
  for (const [userId, hold] of holds) {
    // The timed out have left their rooms but not the holds.
    if (rooms.roomIdOf.has(userId)) {
      heldIds.add(userId);
      if (hold.isForWidth) {
        heldForWidthIds.add(userId);
      }
    }
  }
  return { roomRankOf, heldForWidthIds, heldIds, liveIds, drawScoreOf };
}

/**
 * Steps 6b to 6d: the groups, their claims, each eligible user's destination,
 * and who is tagged.
 *
 * A user is tagged when their group claimed a room, their own room is another
 * the group may claim, and at least `MIN_MERGING_MEMBERS` of their room's
 * members, live or not, are in the group. The counted share decides only
 * whether the group may claim, and leaves out those out for width.
 */
function destinationsOf(
  eligible: readonly EligibleUser[],
  input: RoomStepInput,
  rooms: WorkingRooms,
  holds: ReadonlyMap<string, Hold>,
  liveIds: ReadonlySet<string>,
): Placed {
  const result = formGroups(
    eligible,
    input.settings.groupParameters,
    roomsNow(rooms, holds, liveIds, input.evenSplitSeed),
  );
  const outForWidthIds = new Set(result.outForWidthUserIds);
  const counting: Counting = {
    liveIds,
    leftOutIds: outForWidthIds,
    liveCountOf: liveCounts(rooms, liveIds, outForWidthIds),
  };
  const groupIds = result.groups.map((group) =>
    group.members.map((member) => member.userId),
  );
  const shares = sharesOf(groupIds, rooms, counting);
  const keepers = evenSplitKeepers(
    groupIds,
    shares,
    rooms,
    counting,
    input.evenSplitSeed,
  );
  const destinations = new Map<string, Destination>();
  const groups: PlacedGroup[] = [];
  const mergingIds = new Set<string>();
  groupIds.forEach((memberIds, index) => {
    const { claimed, claimable } = claimFor(
      index,
      shares[index] ?? new Map<string, number>(),
      rooms,
      counting,
      keepers,
    );
    const destination: Destination =
      claimed === null
        ? { kind: "newRoom" }
        : { kind: "room", roomId: claimed.id };
    for (const userId of memberIds) {
      destinations.set(userId, destination);
    }
    groups.push({ memberIds, isMarked: claimed === null });
    if (claimed !== null) {
      const present = countByRoom(memberIds, rooms, () => true);
      for (const userId of memberIds) {
        const own = rooms.roomIdOf.get(userId);
        if (
          own !== undefined &&
          own !== claimed.id &&
          claimable.has(own) &&
          (present.get(own) ?? 0) >= MIN_MERGING_MEMBERS
        ) {
          mergingIds.add(userId);
        }
      }
    }
  });
  for (const userId of result.unplacedUserIds) {
    destinations.set(userId, { kind: "none" });
  }
  return { groups, destinations, mergingIds, outForWidthIds };
}

/**
 * Step 6e: applies each user's destination with the hold, then begins the
 * marked groups' new rooms. Changes `rooms` in place and returns the new
 * holds, and each user who crossed by a merge with the room they left.
 *
 * A user crossing into a room while tagged, by `mergingIds` or by a kept tag
 * on their hold, crosses by a merge. Each user still held, tagged, from the
 * same room and for the same destination as such a crossing has the tag kept
 * on their hold for as long as it lasts.
 *
 * A user out for width at this calculation is held with `isForWidth`; their
 * hold keeps its start while they stay out for width, whatever the
 * destination, and once free they leave their room whatever the destination:
 * an existing room is moved to, and otherwise they have no room until their
 * marked group's room begins.
 */
function applyDestinations(
  input: RoomStepInput,
  state: RoomStepState,
  rooms: WorkingRooms,
  placed: Placed,
): {
  holds: Map<string, Hold>;
  nextCounter: number;
  merged: Map<string, string>;
} {
  const { nowMs, settings } = input;
  const holds = new Map<string, Hold>();
  const merged = new Map<string, string>();
  const taggedHeld: { userId: string; from: string; to: string }[] = [];
  const freeIds = new Set<string>();
  const roomlessIds = new Set<string>();
  const userIds = [...placed.destinations.keys()].sort(compareUserIds);

  for (const userId of userIds) {
    const destination = placed.destinations.get(userId);
    if (destination === undefined) {
      throw new BrokenInvariantError("A placed user has no destination.");
    }
    const current = rooms.roomIdOf.get(userId) ?? null;
    if (current === null) {
      roomlessIds.add(userId);
      if (destination.kind === "room") {
        joinRoom(rooms, userId, destination.roomId);
      }
      continue;
    }
    if (destination.kind === "room" && destination.roomId === current) {
      continue;
    }
    const previous = state.holds.get(userId);
    const isSame =
      previous !== undefined &&
      sameDestination(previous.destination, destination);
    const isForWidth = placed.outForWidthIds.has(userId);
    const keepsStart = isSame || (previous?.isForWidth === true && isForWidth);
    const startedAtMs =
      keepsStart && previous !== undefined ? previous.startedAtMs : nowMs;
    const isMergeKept = isSame && previous.isMergeKept;
    const isTagged = placed.mergingIds.has(userId) || isMergeKept;
    if (nowMs - startedAtMs < settings.roomHoldMs) {
      holds.set(userId, { destination, startedAtMs, isMergeKept, isForWidth });
      if (isTagged && destination.kind === "room") {
        taggedHeld.push({ userId, from: current, to: destination.roomId });
      }
      continue;
    }
    if (destination.kind === "room") {
      joinRoom(rooms, userId, destination.roomId);
      if (isTagged) {
        merged.set(userId, current);
      }
    } else if (destination.kind === "none") {
      leaveRoom(rooms, userId);
    } else if (isForWidth) {
      leaveRoom(rooms, userId);
      roomlessIds.add(userId);
    } else {
      holds.set(userId, {
        destination,
        startedAtMs,
        isMergeKept: false,
        isForWidth,
      });
      freeIds.add(userId);
    }
  }

  const crossings = new Set<string>();
  for (const [userId, from] of merged) {
    crossings.add(crossingKey(from, rooms.roomIdOf.get(userId) ?? ""));
  }
  for (const { userId, from, to } of taggedHeld) {
    const hold = holds.get(userId);
    if (hold !== undefined && crossings.has(crossingKey(from, to))) {
      holds.set(userId, { ...hold, isMergeKept: true });
    }
  }

  let nextCounter = state.nextCounter;
  for (const group of placed.groups) {
    if (!group.isMarked) {
      continue;
    }
    const ready = group.memberIds.filter(
      (userId) => freeIds.has(userId) || roomlessIds.has(userId),
    );
    if (ready.length < settings.groupParameters.minRoomSize) {
      continue;
    }
    const counter = nextCounter;
    nextCounter += 1;
    const roomId = `${String(input.serverStartMs)}-${String(counter)}`;
    rooms.byId.set(roomId, {
      id: roomId,
      counter,
      beganAtMs: nowMs,
      memberIds: new Set(),
    });
    for (const userId of ready) {
      joinRoom(rooms, userId, roomId);
      holds.delete(userId);
    }
    // The group's other users keep their holds, now for the room that began.
    for (const userId of group.memberIds) {
      const hold = holds.get(userId);
      if (hold !== undefined && hold.destination.kind === "newRoom") {
        holds.set(userId, {
          destination: { kind: "room", roomId },
          startedAtMs: hold.startedAtMs,
          isMergeKept: false,
          isForWidth: placed.outForWidthIds.has(userId),
        });
      }
    }
  }
  return { holds, nextCounter, merged };
}

/** A crossing from one room into another, as one key. */
function crossingKey(fromRoomId: string, toRoomId: string): string {
  return `${fromRoomId}>${toRoomId}`;
}

/**
 * One calculation (rule 6, steps 6a to 6f), and what step 6g must tell.
 *
 * @throws InvalidParameterError when a setting is outside its valid range, or
 *   the seed is not a whole number, 0 or more.
 */
export function advanceRooms(
  state: RoomStepState,
  input: RoomStepInput,
): RoomStepResult {
  checkRoomSettings(input.settings);
  if (!Number.isSafeInteger(input.evenSplitSeed) || input.evenSplitSeed < 0) {
    throw new InvalidParameterError(
      "evenSplitSeed",
      `The even split's seed must be a whole number, 0 or more (got ${describeValue(input.evenSplitSeed)}).`,
    );
  }
  const eligible = eligibleAt(input);
  const eligibleIds = idsOf(eligible);
  const liveIds = liveIdsAt(input);
  const rooms = workingRooms(state.rooms);

  // 6a. Remove the timed out.
  for (const userId of [...rooms.roomIdOf.keys()]) {
    if (!eligibleIds.has(userId)) {
      leaveRoom(rooms, userId);
    }
  }

  // 6b to 6d. Calculate, claim, and find each user's destination.
  const placed = destinationsOf(eligible, input, rooms, state.holds, liveIds);

  // 6e. Apply, with a hold.
  const applied = applyDestinations(input, state, rooms, placed);

  // 6f. End empty rooms.
  for (const room of [...rooms.byId.values()]) {
    if (room.memberIds.size === 0) {
      rooms.byId.delete(room.id);
    }
  }

  const records = [...rooms.byId.values()]
    .sort((a, b) => a.counter - b.counter)
    .map((room) =>
      Object.freeze({
        id: room.id,
        counter: room.counter,
        beganAtMs: room.beganAtMs,
        memberIds: Object.freeze([...room.memberIds].sort(compareUserIds)),
      }),
    );
  const next: RoomStepState = Object.freeze({
    rooms: Object.freeze(records),
    holds: applied.holds,
    nextCounter: applied.nextCounter,
    eligibleIds,
    liveIds,
    lastSequence: Math.max(state.lastSequence, highestSequence(input.reports)),
  });

  return Object.freeze({
    state: next,
    changes: changesBetween(state, next, applied.merged),
  });
}

/** The room each user is in, by user id. */
function roomIndex(rooms: readonly RoomRecord[]): Map<string, RoomRecord> {
  const index = new Map<string, RoomRecord>();
  for (const room of rooms) {
    for (const userId of room.memberIds) {
      index.set(userId, room);
    }
  }
  return index;
}

/**
 * For each room, the rooms whose members crossed into it by a merge at this
 * calculation, in room-id order, each with its crossers and those still in it
 * whose hold for the same room has the tag kept.
 */
function joinedInto(
  before: RoomStepState,
  after: RoomStepState,
  merged: ReadonlyMap<string, string>,
  roomAfter: ReadonlyMap<string, RoomRecord>,
): Map<string, readonly JoinedRoomChange[]> {
  const counts = new Map<string, Map<string, number>>();
  for (const [userId, fromRoomId] of merged) {
    const toRoomId = roomAfter.get(userId)?.id;
    if (toRoomId === undefined) {
      throw new BrokenInvariantError("A merged user has no room.");
    }
    const byFrom = counts.get(toRoomId) ?? new Map<string, number>();
    byFrom.set(fromRoomId, (byFrom.get(fromRoomId) ?? 0) + 1);
    counts.set(toRoomId, byFrom);
  }
  for (const [userId, hold] of after.holds) {
    const fromRoomId = roomAfter.get(userId)?.id;
    if (
      !hold.isMergeKept ||
      hold.destination.kind !== "room" ||
      fromRoomId === undefined
    ) {
      continue;
    }
    const byFrom = counts.get(hold.destination.roomId);
    const count = byFrom?.get(fromRoomId);
    if (byFrom !== undefined && count !== undefined) {
      byFrom.set(fromRoomId, count + 1);
    }
  }
  const counterOf = new Map(
    before.rooms.map((room) => [room.id, room.counter]),
  );
  const joined = new Map<string, readonly JoinedRoomChange[]>();
  for (const [toRoomId, byFrom] of counts) {
    joined.set(
      toRoomId,
      // Frozen: one array is handed to the change of every member of the room.
      Object.freeze(
        [...byFrom]
          .sort(([a], [b]) => (counterOf.get(a) ?? 0) - (counterOf.get(b) ?? 0))
          .map(([fromRoomId, count]) => Object.freeze({ fromRoomId, count })),
      ),
    );
  }
  return joined;
}

/** Step 6g's input: what changed for each user between two states, given who crossed by a merge. */
function changesBetween(
  before: RoomStepState,
  after: RoomStepState,
  merged: ReadonlyMap<string, string>,
): readonly UserRoomChange[] {
  const roomBefore = roomIndex(before.rooms);
  const roomAfter = roomIndex(after.rooms);
  const joined = joinedInto(before, after, merged, roomAfter);

  const userIds = [
    ...new Set([...roomBefore.keys(), ...roomAfter.keys()]),
  ].sort(compareUserIds);
  const changes: UserRoomChange[] = [];
  for (const userId of userIds) {
    const oldRoom = roomBefore.get(userId);
    const newRoom = roomAfter.get(userId);
    if (newRoom === undefined) {
      changes.push({ userId, change: { kind: "left" } });
      continue;
    }
    if (oldRoom === undefined || oldRoom.id !== newRoom.id) {
      const fromRoomId = merged.get(userId);
      changes.push({
        userId,
        change:
          fromRoomId === undefined
            ? { kind: "entered", roomId: newRoom.id }
            : { kind: "merged", roomId: newRoom.id, fromRoomId },
      });
      continue;
    }
    const oldIds = new Set(oldRoom.memberIds);
    const newIds = new Set(newRoom.memberIds);
    const arrivedIds = newRoom.memberIds.filter((id) => !oldIds.has(id));
    const leftIds = oldRoom.memberIds.filter((id) => !newIds.has(id));
    const isLivenessChanged = newRoom.memberIds.some(
      (id) =>
        oldIds.has(id) && before.liveIds.has(id) !== after.liveIds.has(id),
    );
    const isListChanged = arrivedIds.length > 0 || leftIds.length > 0;
    if (isListChanged || isLivenessChanged) {
      changes.push({
        userId,
        change: {
          kind: "members",
          roomId: newRoom.id,
          arrivedIds,
          leftIds,
          joined: joined.get(newRoom.id) ?? [],
        },
      });
    }
  }
  return Object.freeze(changes);
}

/** The room `userId` is in, in `state`. Returns `null` when they have none. */
export function roomOfUser(
  state: RoomStepState,
  userId: string,
): RoomRecord | null {
  for (const room of state.rooms) {
    if (room.memberIds.includes(userId)) {
      return room;
    }
  }
  return null;
}
