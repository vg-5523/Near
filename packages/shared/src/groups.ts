/**
 * Calculation 2 of spec 001: given the eligible users at one moment, which groups
 * exist and who is in each.
 *
 * Step 1 links every pair within the link distance and makes each large enough
 * connected set a group. Step 2 widens the search for whoever is left, pass by
 * pass up to the reach limit: in each pass a user first joins the group of their
 * nearest founding member in reach (2a), and only then do the users still left
 * form new groups among themselves (2b). Step 3 leaves the rest unplaced.
 *
 * Pure and deterministic: the users are worked through in id order, every tie is
 * broken by id, and the result does not depend on the order of the input.
 *
 * Owns: the grouping rules and the checks on their parameters.
 * Delegates: every distance, to `distanceM`.
 */

import type { EligibleUser } from "./eligibility.ts";
import { distanceM } from "./position.ts";
import {
  InvalidParameterError,
  RepeatedUserError,
  describeValue,
} from "./refusal.ts";
import { byId, compareUserIds } from "./user-order.ts";

/** The four server settings calculation 2 runs with, as spec 001's "Parameters" table defines them. */
export interface GroupParameters {
  /** `MIN_ROOM_SIZE`: the fewest users that make a group. Valid values: spec 001's Parameters table. */
  readonly minRoomSize: number;
  /** `LINK_DISTANCE`: how close two users must be to count as together. Valid values: spec 001's Parameters table. */
  readonly linkDistanceM: number;
  /** `REACH_LIMIT`: the farthest a user without a group searches. Valid values: spec 001's Parameters table. */
  readonly reachLimitM: number;
  /** `WIDEN_FACTOR`: how much the search distance grows each pass. Valid values: spec 001's Parameters table. */
  readonly widenFactor: number;
}

/** The starting values of calculation 2's parameters, from spec 001. */
export const STARTING_GROUP_PARAMETERS: GroupParameters = Object.freeze({
  minRoomSize: 2,
  linkDistanceM: 50,
  reachLimitM: 1000,
  widenFactor: 2,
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

/** The groups and the unplaced users at one moment. */
export interface GroupsResult {
  /** Every group, listed by its lowest founding member's id. */
  readonly groups: readonly Group[];
  /** The ids of the eligible users in no group, listed by id. */
  readonly unplacedUserIds: readonly string[];
}

/** A rule the calculation keeps by construction turned out not to hold. Never expected. */
class BrokenInvariantError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BrokenInvariantError";
  }
}

/** A group while the calculation is still building it. */
interface GroupDraft {
  readonly formationDistanceM: number;
  readonly foundingMembers: readonly EligibleUser[];
  readonly joiners: { userId: string; joinDistanceM: number }[];
}

const MIN_LINK_DISTANCE_M = 1;
const MIN_WIDEN_FACTOR = 1.1;
const MIN_ROOM_SIZE_FLOOR = 2;

/**
 * The groups formed by `users` under `parameters`, and who is left unplaced.
 *
 * @throws InvalidParameterError when a parameter is outside its valid range.
 * @throws RepeatedUserError when a user id appears more than once in `users`.
 */
export function formGroups(
  users: readonly EligibleUser[],
  parameters: GroupParameters,
): GroupsResult {
  checkGroupParameters(parameters);
  const ordered = [...users].sort(byId);
  checkNoRepeatedUser(ordered);

  // Step 1: the gatherings.
  const gathered = linkIntoGroups(
    ordered,
    parameters.linkDistanceM,
    parameters.minRoomSize,
  );
  const drafts = [...gathered.formed];
  let unplaced = gathered.left;

  // Step 2: widen the search for the unplaced.
  for (const searchM of searchDistancesM(parameters)) {
    if (unplaced.length === 0) {
      break;
    }
    unplaced = joinNearestGroup(unplaced, drafts, searchM);
    const formed = linkIntoGroups(unplaced, searchM, parameters.minRoomSize);
    drafts.push(...formed.formed);
    unplaced = formed.left;
  }

  // Step 3: whoever is left is unplaced.
  return finish(drafts, unplaced);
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
 * The search distances of step 2, in order: `linkDistanceM × widenFactor`, then
 * each previous one times `widenFactor`, every one capped at `reachLimitM`, ending
 * with the pass at `reachLimitM`. The parameter floors make the list finite.
 */
function searchDistancesM(parameters: GroupParameters): number[] {
  const { linkDistanceM, reachLimitM, widenFactor } = parameters;
  let searchM = Math.min(linkDistanceM * widenFactor, reachLimitM);
  const distances = [searchM];
  while (searchM < reachLimitM) {
    searchM = Math.min(searchM * widenFactor, reachLimitM);
    distances.push(searchM);
  }
  return distances;
}

/**
 * Links every pair of `users` within `withinM` and makes each connected set of at
 * least `minRoomSize` a new group, formed at `withinM`, with that set as its
 * founding members. The users in no new group are returned in their given order.
 */
function linkIntoGroups(
  users: readonly EligibleUser[],
  withinM: number,
  minRoomSize: number,
): { formed: GroupDraft[]; left: EligibleUser[] } {
  const parent = users.map((_, i) => i);
  // A union-find over the indices of `users`, halving each path it walks.
  const root = (i: number): number => {
    let at = i;
    let up = parent[at] ?? at;
    while (up !== at) {
      const above = parent[up] ?? up;
      parent[at] = above;
      at = above;
      up = parent[at] ?? at;
    }
    return at;
  };
  for (let i = 0; i < users.length; i++) {
    for (let j = i + 1; j < users.length; j++) {
      const a = users[i];
      const b = users[j];
      if (a !== undefined && b !== undefined) {
        if (distanceM(a.position, b.position) <= withinM) {
          parent[root(j)] = root(i);
        }
      }
    }
  }

  const sets = new Map<number, EligibleUser[]>();
  users.forEach((user, i) => {
    const key = root(i);
    const set = sets.get(key);
    if (set === undefined) {
      sets.set(key, [user]);
    } else {
      set.push(user);
    }
  });

  const formed: GroupDraft[] = [];
  const left: EligibleUser[] = [];
  for (const set of sets.values()) {
    if (set.length >= minRoomSize) {
      formed.push({
        formationDistanceM: withinM,
        foundingMembers: set,
        joiners: [],
      });
    }
  }
  const grouped = new Set(formed.flatMap((draft) => draft.foundingMembers));
  for (const user of users) {
    if (!grouped.has(user)) {
      left.push(user);
    }
  }
  return { formed, left };
}

/**
 * Step 2a for one pass: every user in `unplaced` with a founding member of any
 * group within `searchM` joins the group of their nearest founding member, the
 * lowest id deciding between founding members at exactly the same distance.
 * Measures to founding members only. Returns the users who did not join, in their
 * given order.
 */
function joinNearestGroup(
  unplaced: readonly EligibleUser[],
  drafts: readonly GroupDraft[],
  searchM: number,
): EligibleUser[] {
  const stillUnplaced: EligibleUser[] = [];
  for (const user of unplaced) {
    let nearest: { draft: GroupDraft; userId: string; awayM: number } | null =
      null;
    for (const draft of drafts) {
      for (const foundingMember of draft.foundingMembers) {
        const awayM = distanceM(user.position, foundingMember.position);
        if (
          nearest === null ||
          awayM < nearest.awayM ||
          (awayM === nearest.awayM &&
            compareUserIds(foundingMember.userId, nearest.userId) < 0)
        ) {
          nearest = { draft, userId: foundingMember.userId, awayM };
        }
      }
    }
    if (nearest !== null && nearest.awayM <= searchM) {
      nearest.draft.joiners.push({
        userId: user.userId,
        joinDistanceM: searchM,
      });
    } else {
      stillUnplaced.push(user);
    }
  }
  return stillUnplaced;
}

/** Turns the drafts into the frozen result, in the order spec 001's "The output" fixes. */
function finish(
  drafts: readonly GroupDraft[],
  unplaced: readonly EligibleUser[],
): GroupsResult {
  const groups = drafts.map((draft) => {
    const members: Member[] = [
      ...draft.foundingMembers.map((user) =>
        Object.freeze({
          userId: user.userId,
          isFoundingMember: true,
          joinDistanceM: null,
        }),
      ),
      ...draft.joiners.map((joiner) =>
        Object.freeze({
          userId: joiner.userId,
          isFoundingMember: false,
          joinDistanceM: joiner.joinDistanceM,
        }),
      ),
    ];
    members.sort(byId);
    const lowestFoundingMemberId = draft.foundingMembers
      .map((user) => user.userId)
      .sort(compareUserIds)[0];
    if (lowestFoundingMemberId === undefined) {
      throw new BrokenInvariantError(
        "A group has no founding member, so it has no place in the order of groups.",
      );
    }
    return {
      lowestFoundingMemberId,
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
    unplacedUserIds: Object.freeze(
      // Already in id order: every step keeps the order of the sorted input.
      unplaced.map((user) => user.userId),
    ),
  });
}
