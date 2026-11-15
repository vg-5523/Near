/**
 * Calculation 2 of spec 001: given the eligible users at one moment, which groups
 * exist and who is in each, no group wider than the room width limit.
 *
 * A. The free run: steps 1 to 3 as they are without a limit (`group-steps.ts`).
 * If no group of it is wider than the take width (the limit less the margin),
 * it is the answer. B. Otherwise each room handed in is divided into parts:
 * its members the free run put in one group, and a member alone of their room
 * in a group that cannot take them goes with their nearest room-mate's part.
 * C. In each part of two or more, rule C (`width.ts`) says who stays and who is
 * put out. D. Each part's kept members start as one company (`companies.ts`),
 * everyone else as a company of one, and E. the steps run again with every
 * join asked of the companies, in an order that puts kept members first, then
 * people in a room, then the sweep from west to east.
 *
 * Pure and deterministic: users are indices in id order, every distance is
 * asked of one table (`pair-distances.ts`), every tie is broken by id, and the
 * result does not depend on the order of the input. Positions are read only for
 * the sweep and for the four extremes of the check of width.
 *
 * Owns: the flow of the five sections, the check of width, the second run's
 * order, the output, and the checks on the parameters.
 * Delegates: the steps, to `group-steps.ts`; every distance, to the table;
 * the parts of a room and who of each stays, to `room-parts.ts` and
 * `width.ts`; who may be put together, to the companies.
 */

import { BrokenInvariantError } from "./broken-invariant.ts";
import { createCompanies, type Companies } from "./companies.ts";
import type { EligibleUser } from "./eligibility.ts";
import {
  ACCEPT_EVERY_JOIN,
  membersOf,
  runSteps,
  searchDistancesM,
  type StepRules,
  type StepsResult,
} from "./group-steps.ts";
import {
  distanceBetweenUsers,
  pairDistances,
  type PairDistances,
} from "./pair-distances.ts";
import {
  InvalidParameterError,
  RepeatedUserError,
  describeValue,
} from "./refusal.ts";
import {
  heldWithNoRoomMate,
  seatsOf,
  whoStaysInEachPart,
  type Seat,
} from "./room-parts.ts";
import { byId, compareUserIds } from "./user-order.ts";
import type { WidthLimits } from "./width.ts";

/** The six server settings calculation 2 runs with, as spec 001's "Parameters" table defines them. */
export interface GroupParameters {
  /** `MIN_ROOM_SIZE`: the fewest users that make a group. Valid values: spec 001's Parameters table. */
  readonly minRoomSize: number;
  /** `LINK_DISTANCE`: how close two users must be to count as together. Valid values: spec 001's Parameters table. */
  readonly linkDistanceM: number;
  /** `REACH_LIMIT`: the farthest a user without a group searches. Valid values: spec 001's Parameters table. */
  readonly reachLimitM: number;
  /** `WIDEN_FACTOR`: how much the search distance grows each pass. Valid values: spec 001's Parameters table. */
  readonly widenFactor: number;
  /** `ROOM_WIDTH_LIMIT`: the farthest apart two members of one room may be. Valid: finite, at least `linkDistanceM`, at most `reachLimitM`. */
  readonly roomWidthLimitM: number;
  /** `ROOM_WIDTH_MARGIN`: how far under the limit a room stops taking people, and how far under it someone held for width must come to be cleared. Valid: finite, 0 or more, leaving a take width of at least `linkDistanceM`. */
  readonly roomWidthMarginM: number;
}

/** The starting values of calculation 2's parameters, from spec 001. */
export const STARTING_GROUP_PARAMETERS: GroupParameters = Object.freeze({
  minRoomSize: 2,
  linkDistanceM: 50,
  reachLimitM: 1000,
  widenFactor: 2,
  roomWidthLimitM: 1000,
  roomWidthMarginM: 100,
});

/** One user in a group. */
export interface Member {
  readonly userId: string;
  /** Whether the user is one of those the group started with (step 1 or step 2b). */
  readonly isFoundingMember: boolean;
  /**
   * The search distance of the pass in which the user joined (step 2a), or null for
   * a founding member. It is the pass's distance, not the distance the user measured.
   */
  readonly joinDistanceM: number | null;
}

/** One group the calculation found. */
export interface Group {
  /** `LINK_DISTANCE` for a group from step 1; the pass's search distance for one from step 2b. */
  readonly formationDistanceM: number;
  /** Every member, listed by id. */
  readonly members: readonly Member[];
}

/** What calculation 2 is told about the rooms that exist now. An id that is not among the users, or is in no room, is ignored wherever it appears. */
export interface RoomsNow {
  /** Each user who is in a room, with that room's rank: 0 for the room the claim ranks first (earliest `beganAtMs`, then lowest counter), 1 for the next, and so on. Two users of one rank share a room. A user who is absent is in no room. */
  readonly roomRankOf: ReadonlyMap<string, number>;
  /** The users whose hold, carried from the last calculation, is for width. */
  readonly heldForWidthIds: ReadonlySet<string>;
  /** The users with any hold carried from the last calculation, for width or not: those already on their way out of the room they are in. Holds every id of `heldForWidthIds`. */
  readonly heldIds: ReadonlySet<string>;
  /** The users with the app open (live). */
  readonly liveIds: ReadonlySet<string>;
  /** Each room member's draw score in their room, `evenSplitScore(seed, roomId, userId)`. When absent, as in the sandbox, the lower id stands in for it. */
  readonly drawScoreOf?: ReadonlyMap<string, number>;
}

/** The groups and the unplaced users at one moment. */
export interface GroupsResult {
  /** Every group, listed by its lowest founding member's id. */
  readonly groups: readonly Group[];
  /** The ids of the eligible users in no group, listed by id. */
  readonly unplacedUserIds: readonly string[];
  /** The users the width limit holds out of the room they are in at this calculation: each one rule C puts out now, and each one handed in as held for width who is not back. Listed by id. Empty when no rooms are handed in. */
  readonly outForWidthUserIds: readonly string[];
}

const MIN_LINK_DISTANCE_M = 1;
const MIN_WIDEN_FACTOR = 1.1;
const MIN_ROOM_SIZE_FLOOR = 2;

/**
 * The groups formed by `users` under `parameters`, and who is left unplaced,
 * given the rooms that exist now, if any.
 *
 * @throws InvalidParameterError when a parameter is outside its valid range.
 * @throws RepeatedUserError when a user id appears more than once in `users`.
 */
export function formGroups(
  users: readonly EligibleUser[],
  parameters: GroupParameters,
  rooms?: RoomsNow,
): GroupsResult {
  return formGroupsWith(users, parameters, rooms, distanceBetweenUsers);
}

/**
 * `formGroups` with every distance taken from `measure`, each pair at most
 * once below the table's ceiling. For the probe and the tests; `formGroups` is
 * this with `distanceM`.
 *
 * @throws InvalidParameterError when a parameter is outside its valid range.
 * @throws RepeatedUserError when a user id appears more than once in `users`.
 */
export function formGroupsWith(
  users: readonly EligibleUser[],
  parameters: GroupParameters,
  rooms: RoomsNow | undefined,
  measure: (a: EligibleUser, b: EligibleUser) => number,
): GroupsResult {
  return formGroupsCounted(users, parameters, rooms, measure).result;
}

/**
 * `formGroupsWith`, and how many distances its table measured and was asked
 * for: what the probe reports.
 *
 * @throws InvalidParameterError when a parameter is outside its valid range.
 * @throws RepeatedUserError when a user id appears more than once in `users`.
 */
export function formGroupsCounted(
  users: readonly EligibleUser[],
  parameters: GroupParameters,
  rooms: RoomsNow | undefined,
  measure: (a: EligibleUser, b: EligibleUser) => number,
): {
  readonly result: GroupsResult;
  readonly measured: number;
  readonly asked: number;
} {
  checkGroupParameters(parameters);
  const ordered = [...users].sort(byId);
  checkNoRepeatedUser(ordered);
  const distances = pairDistances(ordered, measure);
  const result = calculate(ordered, parameters, rooms, distances);
  return { result, measured: distances.measured, asked: distances.asked };
}

/** Sections A to E over users in id order, every distance asked of `distances`. */
function calculate(
  ordered: readonly EligibleUser[],
  parameters: GroupParameters,
  rooms: RoomsNow | undefined,
  distances: PairDistances,
): GroupsResult {
  const steps = {
    minRoomSize: parameters.minRoomSize,
    linkDistanceM: parameters.linkDistanceM,
    searchDistancesM: searchDistancesM(parameters),
  };
  const limits: WidthLimits = {
    limitM: parameters.roomWidthLimitM,
    takeWidthM: parameters.roomWidthLimitM - parameters.roomWidthMarginM,
  };
  const seats = seatsOf(ordered, rooms);

  // A. The free run.
  const free = runSteps(ordered.length, steps, ACCEPT_EVERY_JOIN, distances);
  const isAnyTooWide = free.drafts.some((draft) =>
    isWiderThan(membersOf(draft), limits.takeWidthM, ordered, distances),
  );
  if (!isAnyTooWide) {
    return finish(ordered, free, heldWithNoRoomMate(free, seats));
  }

  // B and C. Parts, and who stays.
  const decided = whoStaysInEachPart(free, seats, limits, ordered, distances);

  // D and E. Companies, and the second run.
  const companies = createCompanies(
    ordered.length,
    decided.keptParts,
    limits.takeWidthM,
    distances,
  );
  const rules = secondRunRules(ordered, seats, decided.keptParts, companies);
  const second = runSteps(ordered.length, steps, rules, distances);
  return finish(ordered, second, decided.outForWidth);
}

/** Throws an `InvalidParameterError` naming the first of calculation 2's parameters found outside its valid range. */
function checkGroupParameters(parameters: GroupParameters): void {
  const { minRoomSize, linkDistanceM, reachLimitM, widenFactor } = parameters;
  if (
    !Number.isFinite(minRoomSize) ||
    !Number.isInteger(minRoomSize) ||
    minRoomSize < MIN_ROOM_SIZE_FLOOR
  ) {
    throw new InvalidParameterError(
      "MIN_ROOM_SIZE",
      `MIN_ROOM_SIZE must be a whole number, ${String(MIN_ROOM_SIZE_FLOOR)} or more (got ${describeValue(minRoomSize)}).`,
    );
  }
  if (!Number.isFinite(linkDistanceM) || linkDistanceM < MIN_LINK_DISTANCE_M) {
    throw new InvalidParameterError(
      "LINK_DISTANCE",
      `LINK_DISTANCE must be a number of metres, at least ${String(MIN_LINK_DISTANCE_M)} (got ${describeValue(linkDistanceM)}).`,
    );
  }
  if (!Number.isFinite(reachLimitM) || reachLimitM < linkDistanceM) {
    throw new InvalidParameterError(
      "REACH_LIMIT",
      `REACH_LIMIT must be a number of metres, at least LINK_DISTANCE, which is ${String(linkDistanceM)} (got ${describeValue(reachLimitM)}).`,
    );
  }
  if (!Number.isFinite(widenFactor) || widenFactor < MIN_WIDEN_FACTOR) {
    throw new InvalidParameterError(
      "WIDEN_FACTOR",
      `WIDEN_FACTOR must be a number, at least ${String(MIN_WIDEN_FACTOR)} (got ${describeValue(widenFactor)}).`,
    );
  }
  checkWidthParameters(parameters);
}

/** Throws an `InvalidParameterError` naming the first of the two width parameters found outside its valid range. */
function checkWidthParameters(parameters: GroupParameters): void {
  const { linkDistanceM, reachLimitM, roomWidthLimitM, roomWidthMarginM } =
    parameters;
  if (
    !Number.isFinite(roomWidthLimitM) ||
    roomWidthLimitM < linkDistanceM ||
    roomWidthLimitM > reachLimitM
  ) {
    throw new InvalidParameterError(
      "ROOM_WIDTH_LIMIT",
      `ROOM_WIDTH_LIMIT must be a number of metres, at least LINK_DISTANCE, which is ${String(linkDistanceM)}, and at most REACH_LIMIT, which is ${String(reachLimitM)} (got ${describeValue(roomWidthLimitM)}).`,
    );
  }
  if (
    !Number.isFinite(roomWidthMarginM) ||
    roomWidthMarginM < 0 ||
    roomWidthLimitM - roomWidthMarginM < linkDistanceM
  ) {
    throw new InvalidParameterError(
      "ROOM_WIDTH_MARGIN",
      `ROOM_WIDTH_MARGIN must be a number of metres, 0 or more, leaving ROOM_WIDTH_LIMIT less it at least LINK_DISTANCE, which is ${String(linkDistanceM)} (got ${describeValue(roomWidthMarginM)}).`,
    );
  }
}

/** Throws on the first id that appears twice in `ordered`, which is sorted by id. */
function checkNoRepeatedUser(ordered: readonly EligibleUser[]): void {
  for (let i = 1; i < ordered.length; i++) {
    const userId = ordered[i]?.userId;
    if (userId !== undefined && userId === ordered[i - 1]?.userId) {
      throw new RepeatedUserError(userId);
    }
  }
}

/**
 * Whether any two of `members` are more than `takeWidthM` apart. Decided
 * only with the table's distances: first whether everyone is within half the
 * take width, less a metre, of the lowest id; then the six pairs of the most
 * western, eastern, southern and northern members; then every pair, stopping
 * at the first too far apart.
 */
function isWiderThan(
  members: readonly number[],
  takeWidthM: number,
  ordered: readonly EligibleUser[],
  distances: PairDistances,
): boolean {
  if (members.length < 2) {
    return false;
  }
  const lowest = members.reduce((low, index) => Math.min(low, index));
  const halfM = takeWidthM / 2 - 1;
  if (
    members.every(
      (index) => index === lowest || distances.between(lowest, index) <= halfM,
    )
  ) {
    return false;
  }
  const extremes = [...new Set(extremesOf(members, ordered))];
  for (let i = 0; i < extremes.length; i += 1) {
    for (let j = i + 1; j < extremes.length; j += 1) {
      if (
        distances.between(extremes[i] ?? -1, extremes[j] ?? -1) > takeWidthM
      ) {
        return true;
      }
    }
  }
  for (let i = 0; i < members.length; i += 1) {
    for (let j = i + 1; j < members.length; j += 1) {
      if (distances.between(members[i] ?? -1, members[j] ?? -1) > takeWidthM) {
        return true;
      }
    }
  }
  return false;
}

/** The most western, eastern, southern and northern of `members`, by position, the first in id order on a tie. */
function extremesOf(
  members: readonly number[],
  ordered: readonly EligibleUser[],
): number[] {
  const at = (index: number) => ordered[index]?.position ?? { lat: 0, lng: 0 };
  let west = members[0] ?? -1;
  let east = west;
  let south = west;
  let north = west;
  for (const index of [...members].sort((a, b) => a - b)) {
    const { lat, lng } = at(index);
    if (lng < at(west).lng) {
      west = index;
    }
    if (lng > at(east).lng) {
      east = index;
    }
    if (lat < at(south).lat) {
      south = index;
    }
    if (lat > at(north).lat) {
      north = index;
    }
  }
  return [west, east, south, north];
}

/**
 * The rules of the second run. Kept members are ordered by room rank, then
 * the sweep; everyone else by whether they are in a room, those who are first,
 * then the sweep. The sweep runs west to east by longitude, then south to
 * north by latitude, then by id. In each linking, pairs of two kept members
 * come first, then pairs of two who are not, then pairs of one of each. In the
 * joining step, users in a room go first, then those in none, each by id.
 */
function secondRunRules(
  ordered: readonly EligibleUser[],
  seats: readonly Seat[],
  keptParts: readonly (readonly number[])[],
  companies: Companies,
): StepRules {
  const isKept = new Uint8Array(ordered.length);
  for (const part of keptParts) {
    for (const index of part) {
      isKept[index] = 1;
    }
  }
  const sweepPlace = new Int32Array(ordered.length);
  ordered
    .map((user, index) => ({ index, ...user.position }))
    .sort((a, b) => a.lng - b.lng || a.lat - b.lat || a.index - b.index)
    .forEach(({ index }, place) => {
      sweepPlace[index] = place;
    });
  const bySweep = (a: number, b: number) =>
    (sweepPlace[a] ?? 0) - (sweepPlace[b] ?? 0);
  const rankOf = (index: number) => seats[index]?.rank ?? null;
  const all = Array.from({ length: ordered.length }, (_, i) => i);
  const keptOrder = all
    .filter((i) => isKept[i] === 1)
    .sort((a, b) => (rankOf(a) ?? 0) - (rankOf(b) ?? 0) || bySweep(a, b));
  const inRoomFirst = (index: number) => (rankOf(index) === null ? 1 : 0);
  const othersOrder = all
    .filter((i) => isKept[i] !== 1)
    .sort((a, b) => inRoomFirst(a) - inRoomFirst(b) || bySweep(a, b));

  return {
    forEachPair(indices, visit) {
      const isHere = new Uint8Array(ordered.length);
      for (const index of indices) {
        isHere[index] = 1;
      }
      const kept = keptOrder.filter((i) => isHere[i] === 1);
      const others = othersOrder.filter((i) => isHere[i] === 1);
      for (let i = 0; i < kept.length; i += 1) {
        for (let j = i + 1; j < kept.length; j += 1) {
          visit(kept[i] ?? -1, kept[j] ?? -1);
        }
      }
      for (let i = 0; i < others.length; i += 1) {
        for (let j = i + 1; j < others.length; j += 1) {
          visit(others[i] ?? -1, others[j] ?? -1);
        }
      }
      for (const other of others) {
        for (const member of kept) {
          visit(other, member);
        }
      }
    },
    joinOrder: (indices) => [
      ...indices.filter((i) => rankOf(i) !== null),
      ...indices.filter((i) => rankOf(i) === null),
    ],
    join: (a, b) => companies.join(a, b),
  };
}

/** Turns a run into the frozen result, in the order spec 001's "The output" fixes. */
function finish(
  ordered: readonly EligibleUser[],
  run: StepsResult,
  outForWidth: readonly number[],
): GroupsResult {
  const idOf = (index: number): string => {
    const user = ordered[index];
    if (user === undefined) {
      throw new BrokenInvariantError("An index names no user.");
    }
    return user.userId;
  };
  const groups = run.drafts.map((draft) => {
    const members: Member[] = [
      ...draft.foundingMembers.map((index) =>
        Object.freeze({
          userId: idOf(index),
          isFoundingMember: true,
          joinDistanceM: null,
        }),
      ),
      ...draft.joiners.map((joiner) =>
        Object.freeze({
          userId: idOf(joiner.index),
          isFoundingMember: false,
          joinDistanceM: joiner.joinDistanceM,
        }),
      ),
    ];
    members.sort(byId);
    // Founding members are listed in id order by every step.
    const lowestFounding = draft.foundingMembers[0];
    if (lowestFounding === undefined) {
      throw new BrokenInvariantError(
        "A group has no founding member, so it has no place in the order of groups.",
      );
    }
    return {
      lowestFoundingMemberId: idOf(lowestFounding),
      group: Object.freeze({
        formationDistanceM: draft.formationDistanceM,
        members: Object.freeze(members),
      }),
    };
  });
  groups.sort((a, b) =>
    compareUserIds(a.lowestFoundingMemberId, b.lowestFoundingMemberId),
  );

  return Object.freeze({
    groups: Object.freeze(groups.map((entry) => entry.group)),
    unplacedUserIds: Object.freeze(run.unplaced.map(idOf)),
    outForWidthUserIds: Object.freeze(
      [...new Set(outForWidth)].sort((a, b) => a - b).map(idOf),
    ),
  });
}
