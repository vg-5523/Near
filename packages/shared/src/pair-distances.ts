/**
 * Every distance of one run of calculation 2, measured at most once.
 *
 * The users are named by their index in id order. Up to `maxUsers` users, the
 * table keeps every distance it has measured, filled as pairs are asked for,
 * so a pair never asked costs nothing and a pair asked again costs a read.
 * Above it there is no table, and every asking measures again. Everything it
 * answers is the measure's own number: nothing here estimates or rounds.
 *
 * It is the only file of the calculation that measures: `groups.ts`,
 * `group-steps.ts`, `width.ts` and `companies.ts` ask it, never a position.
 *
 * Owns: the table, and the counts of distances measured and asked for.
 */

import { BrokenInvariantError } from "./broken-invariant.ts";
import type { EligibleUser } from "./eligibility.ts";
import { distanceM } from "./position.ts";

/** The most users whose distances are kept in a table: above it every asking measures again. */
export const PAIR_TABLE_MAX_USERS = 3_000;

/** The distances between the users of one calculation, by their indices in id order. */
export interface PairDistances {
  /** The distance between the two users, by their indices in id order. */
  between(indexA: number, indexB: number): number;
  /** How many distances were measured, for the probe and the tests. */
  readonly measured: number;
  /** How many distances were asked for, for the probe and the tests. */
  readonly asked: number;
}

/** The distance between two users at their true positions, by `distanceM`: the measure `formGroups` hands the table. */
export function distanceBetweenUsers(a: EligibleUser, b: EligibleUser): number {
  return distanceM(a.position, b.position);
}

/** Not measured yet: a distance is never negative. */
const NOT_MEASURED = -1;

/**
 * A table of the distances between `users`, measured by `measure` the first
 * time each pair is asked for, while there are at most `maxUsers` users.
 */
export function pairDistances(
  users: readonly EligibleUser[],
  measure: (a: EligibleUser, b: EligibleUser) => number,
  maxUsers: number = PAIR_TABLE_MAX_USERS,
): PairDistances {
  const n = users.length;
  const table =
    n <= maxUsers
      ? new Float64Array((n * (n - 1)) / 2).fill(NOT_MEASURED)
      : null;
  let measured = 0;
  let asked = 0;

  /** Measures the pair with the lower index first, so a pair is always measured the same way round. */
  function measureNow(low: number, high: number): number {
    const a = users[low];
    const b = users[high];
    if (a === undefined || b === undefined) {
      throw new BrokenInvariantError(
        "A distance was asked for an index that names no user.",
      );
    }
    measured += 1;
    return measure(a, b);
  }

  return {
    between(indexA, indexB) {
      asked += 1;
      const low = Math.min(indexA, indexB);
      const high = Math.max(indexA, indexB);
      if (table === null || low === high) {
        return measureNow(low, high);
      }
      // The pair low < high sits after every pair of a lower first index.
      const slot = (low * (2 * n - low - 1)) / 2 + (high - low - 1);
      const kept = table[slot] ?? NOT_MEASURED;
      if (kept >= 0) {
        return kept;
      }
      const distance = measureNow(low, high);
      table[slot] = distance;
      return distance;
    },
    get measured() {
      return measured;
    },
    get asked() {
      return asked;
    },
  };
}
