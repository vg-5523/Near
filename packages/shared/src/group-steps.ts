/**
 * Steps 1 to 3 of spec 001's calculation 2, written once for both of its
 * runs: the free run, which asks nothing and is today's calculation, and the
 * second run, which asks every join of the companies.
 *
 * Step 1 links pairs within the link distance and makes each large enough set
 * a group. Step 2 widens the search for whoever is left, pass by pass up to the
 * reach limit: in each pass each user left tries the groups with a founding
 * member in reach, nearest first (2a), and then the users still left link
 * among themselves (2b). Step 3 leaves the rest unplaced.
 *
 * Users are indices in id order, and every distance is asked of the table. A
 * run's rules decide the order pairs are tried in, the order users join in,
 * and whether two users may be put together; with rules that accept every
 * join, every order gives the same groups.
 *
 * Step 1 asks every pair of a user it leaves alone, so it knows that user's
 * nearest distance to anyone. A pass of step 2 passes over every user whose
 * nearest is farther than its distance: nobody is in reach of them, so they
 * can neither join a group nor link, and asking their pairs again would change
 * nothing.
 *
 * Owns: the steps and the search distances.
 * Delegates: every distance, to the table; every join, to the run's rules.
 */

import type { PairDistances } from "./pair-distances.ts";

/** A group while a run is still building it, its users by index. */
export interface GroupDraft {
  /** `LINK_DISTANCE` for a group from step 1; the pass's search distance for one from step 2b. */
  readonly formationDistanceM: number;
  /** The users it started with, in id order. */
  readonly foundingMembers: readonly number[];
  /** Those who joined it in step 2a, each with their pass's search distance. */
  readonly joiners: {
    readonly index: number;
    readonly joinDistanceM: number;
  }[];
}

/** How one run asks its questions. */
export interface StepRules {
  /** Calls `visit` with every pair of `indices`, which are in id order, in the order this run tries them. */
  forEachPair(
    indices: readonly number[],
    visit: (a: number, b: number) => void,
  ): void;
  /** The users of `indices`, which are in id order, in the order they try to join a group in step 2a. */
  joinOrder(indices: readonly number[]): readonly number[];
  /** Whether the two users may be put together; when it answers yes, they are together from then on. */
  join(a: number, b: number): boolean;
}

/** What one run gives. */
export interface StepsResult {
  readonly drafts: readonly GroupDraft[];
  /** The users in no group, in id order. */
  readonly unplaced: readonly number[];
}

/** The parameters the steps read. */
export interface StepParameters {
  readonly minRoomSize: number;
  readonly linkDistanceM: number;
  /** Step 2's search distances, in order. */
  readonly searchDistancesM: readonly number[];
}

/** Every member of a draft, founding members first. */
export function membersOf(draft: GroupDraft): number[] {
  return [
    ...draft.foundingMembers,
    ...draft.joiners.map((joiner) => joiner.index),
  ];
}

/** Each user's group in a run, by index: the draft's place in the run, or -1 for none. */
export function groupIndexOf(run: StepsResult, userCount: number): Int32Array {
  const groupOf = new Int32Array(userCount).fill(-1);
  run.drafts.forEach((draft, place) => {
    for (const index of membersOf(draft)) {
      groupOf[index] = place;
    }
  });
  return groupOf;
}

/**
 * The search distances of step 2, in order: `linkDistanceM × widenFactor`, then
 * each previous one times `widenFactor`, every one capped at `reachLimitM`, ending
 * with the pass at `reachLimitM`. The parameter floors make the list finite.
 */
export function searchDistancesM(parameters: {
  readonly linkDistanceM: number;
  readonly reachLimitM: number;
  readonly widenFactor: number;
}): number[] {
  const { linkDistanceM, reachLimitM, widenFactor } = parameters;
  let searchM = Math.min(linkDistanceM * widenFactor, reachLimitM);
  const distances = [searchM];
  while (searchM < reachLimitM) {
    searchM = Math.min(searchM * widenFactor, reachLimitM);
    distances.push(searchM);
  }
  return distances;
}

/** Rules that accept every join and try pairs and users in id order: the free run. */
export const ACCEPT_EVERY_JOIN: StepRules = Object.freeze({
  forEachPair(
    indices: readonly number[],
    visit: (a: number, b: number) => void,
  ): void {
    for (let i = 0; i < indices.length; i += 1) {
      for (let j = i + 1; j < indices.length; j += 1) {
        visit(indices[i] ?? -1, indices[j] ?? -1);
      }
    }
  },
  joinOrder: (indices: readonly number[]) => indices,
  join: () => true,
});

/** Steps 1 to 3 over users `0` to `userCount - 1`, asking `rules`. */
export function runSteps(
  userCount: number,
  parameters: StepParameters,
  rules: StepRules,
  distances: PairDistances,
): StepsResult {
  const everyone = Array.from({ length: userCount }, (_, i) => i);
  const parent = new Int32Array(userCount);
  const nearestM = new Float64Array(userCount).fill(Number.POSITIVE_INFINITY);
  const gathered = linkIntoGroups(
    everyone,
    parameters.linkDistanceM,
    parent,
    { parameters, rules, distances },
    nearestM,
  );
  const drafts = [...gathered.formed];
  let unplaced = gathered.left;
  for (const searchM of parameters.searchDistancesM) {
    if (unplaced.length === 0) {
      break;
    }
    const inReach = unplaced.filter(
      (index) => (nearestM[index] ?? Number.POSITIVE_INFINITY) <= searchM,
    );
    const outOfReach = unplaced.filter(
      (index) => !((nearestM[index] ?? Number.POSITIVE_INFINITY) <= searchM),
    );
    const notJoined = joinNearestGroup(
      inReach,
      drafts,
      searchM,
      rules,
      distances,
    );
    const formed = linkIntoGroups(notJoined, searchM, parent, {
      parameters,
      rules,
      distances,
    });
    drafts.push(...formed.formed);
    unplaced = [...formed.left, ...outOfReach].sort((a, b) => a - b);
  }
  return { drafts, unplaced };
}

/**
 * Links each pair of `indices` within `withinM` whom the rules let join, and
 * makes each connected set of at least `minRoomSize` a new group, formed at
 * `withinM`, with that set as its founding members. A pair already in one set
 * is not measured. The users in no new group are returned in id order.
 * `parent` is the run's own array, one slot per user, set afresh here for the
 * users of this linking. When `nearestM` is given, each user's slot is lowered
 * to every distance asked of their pairs, which for a user left alone is every
 * pair of theirs.
 */
function linkIntoGroups(
  indices: readonly number[],
  withinM: number,
  parent: Int32Array,
  run: {
    readonly parameters: StepParameters;
    readonly rules: StepRules;
    readonly distances: PairDistances;
  },
  nearestM: Float64Array | null = null,
): { formed: GroupDraft[]; left: number[] } {
  for (const index of indices) {
    parent[index] = index;
  }
  // A union-find over the users of this linking, halving each path it walks.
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
  run.rules.forEachPair(indices, (a, b) => {
    const rootA = root(a);
    const rootB = root(b);
    if (rootA === rootB) {
      return;
    }
    const awayM = run.distances.between(a, b);
    if (nearestM !== null) {
      nearestM[a] = Math.min(nearestM[a] ?? awayM, awayM);
      nearestM[b] = Math.min(nearestM[b] ?? awayM, awayM);
    }
    if (awayM <= withinM && run.rules.join(a, b)) {
      parent[rootB] = rootA;
    }
  });

  const sets = new Map<number, number[]>();
  for (const index of indices) {
    const key = root(index);
    const set = sets.get(key);
    if (set === undefined) {
      sets.set(key, [index]);
    } else {
      set.push(index);
    }
  }
  const formed: GroupDraft[] = [];
  const left: number[] = [];
  for (const set of sets.values()) {
    if (set.length >= run.parameters.minRoomSize) {
      formed.push({
        formationDistanceM: withinM,
        foundingMembers: set,
        joiners: [],
      });
    } else {
      left.push(...set);
    }
  }
  left.sort((a, b) => a - b);
  return { formed, left };
}

/**
 * Step 2a for one pass: each user of `unplaced`, in the rules' order, tries the
 * groups that have a founding member within `searchM`, each group once at its
 * nearest founding member, nearest first, the lower id deciding between
 * founding members at exactly the same distance, and joins the first the rules
 * let them join. Measures to founding members only. Returns the users who did
 * not join, in id order.
 */
function joinNearestGroup(
  unplaced: readonly number[],
  drafts: readonly GroupDraft[],
  searchM: number,
  rules: StepRules,
  distances: PairDistances,
): number[] {
  const stillUnplaced: number[] = [];
  for (const user of rules.joinOrder(unplaced)) {
    const tries: { draft: GroupDraft; at: number; awayM: number }[] = [];
    for (const draft of drafts) {
      let nearest: { at: number; awayM: number } | null = null;
      for (const foundingMember of draft.foundingMembers) {
        const awayM = distances.between(user, foundingMember);
        if (
          nearest === null ||
          awayM < nearest.awayM ||
          (awayM === nearest.awayM && foundingMember < nearest.at)
        ) {
          nearest = { at: foundingMember, awayM };
        }
      }
      if (nearest !== null && nearest.awayM <= searchM) {
        tries.push({ draft, ...nearest });
      }
    }
    tries.sort((a, b) => a.awayM - b.awayM || a.at - b.at);
    const taken = tries.find((each) => rules.join(user, each.at));
    if (taken === undefined) {
      stillUnplaced.push(user);
    } else {
      taken.draft.joiners.push({ index: user, joinDistanceM: searchM });
    }
  }
  stillUnplaced.sort((a, b) => a - b);
  return stillUnplaced;
}
