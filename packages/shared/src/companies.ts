/**
 * The companies of calculation 2's second run (spec 001, calculation 2, "D.
 * Companies"): who has been taken together so far, so that nobody is put
 * beside anyone they are farther than the take width from.
 *
 * Each part's kept members start as one company, and everyone else as a
 * company of one. Two people in one company always join. Two companies join
 * only if every person of one is within the take width of every person of the
 * other, and then they are one company. A refusal is remembered for those two
 * companies and for whatever either grows into, to the end of the run: a
 * company only grows, so a pair too far apart stays in it.
 *
 * Handed indices and the distance table, never a position, so it cannot
 * measure.
 *
 * Owns: which company each user is in, and which companies refused each other.
 * Invariants: the refusals are kept at each company's root, in both
 * directions: whenever company A's set names B, B's set names A.
 */

import { BrokenInvariantError } from "./broken-invariant.ts";
import type { PairDistances } from "./pair-distances.ts";

/** Who has been taken together in one run of calculation 2. */
export interface Companies {
  /** Joins the two users' companies if every person of one is within the take width of every person of the other, or they are one already. Returns whether they are one now. */
  join(indexA: number, indexB: number): boolean;
}

/**
 * The companies of `userCount` users, by index: each of `keptParts` one
 * company already, everyone else a company of one.
 */
export function createCompanies(
  userCount: number,
  keptParts: readonly (readonly number[])[],
  takeWidthM: number,
  distances: PairDistances,
): Companies {
  const parent = Int32Array.from({ length: userCount }, (_, i) => i);
  const membersOf = new Map<number, number[]>();
  const refusedBy = new Map<number, Set<number>>();

  function root(index: number): number {
    let at = index;
    let up = parent[at] ?? at;
    while (up !== at) {
      const above = parent[up] ?? up;
      parent[at] = above;
      at = above;
      up = parent[at] ?? at;
    }
    return at;
  }

  function members(company: number): number[] {
    return membersOf.get(company) ?? [company];
  }

  function refusals(company: number): Set<number> {
    const found = refusedBy.get(company);
    if (found !== undefined) {
      return found;
    }
    const made = new Set<number>();
    refusedBy.set(company, made);
    return made;
  }

  /** Makes the two companies one, rooted at the larger, and carries both refusals to the new root. */
  function unite(a: number, b: number): void {
    const keep = members(a).length >= members(b).length ? a : b;
    const gone = keep === a ? b : a;
    parent[gone] = keep;
    // The smaller company's members are added to the larger's own list.
    const kept = membersOf.get(keep) ?? [keep];
    for (const index of members(gone)) {
      kept.push(index);
    }
    membersOf.set(keep, kept);
    membersOf.delete(gone);

    const goneSet = refusedBy.get(gone);
    if (goneSet === undefined) {
      return;
    }
    refusedBy.delete(gone);
    const named = [...goneSet];
    const keepSet = refusals(keep);
    const [larger, smaller] =
      keepSet.size >= goneSet.size ? [keepSet, goneSet] : [goneSet, keepSet];
    for (const company of smaller) {
      larger.add(company);
    }
    refusedBy.set(keep, larger);
    // Every company that refused the one gone has refused the new root.
    for (const company of named) {
      const theirs = refusedBy.get(company);
      if (theirs === undefined) {
        throw new BrokenInvariantError(
          "A refusal is remembered on one side only.",
        );
      }
      theirs.delete(gone);
      theirs.add(keep);
    }
  }

  function fits(a: number, b: number): boolean {
    for (const x of members(a)) {
      for (const y of members(b)) {
        if (distances.between(x, y) > takeWidthM) {
          return false;
        }
      }
    }
    return true;
  }

  for (const part of keptParts) {
    const [first, ...rest] = part;
    if (first === undefined) {
      continue;
    }
    for (const index of rest) {
      const a = root(first);
      const b = root(index);
      if (a !== b) {
        unite(a, b);
      }
    }
  }

  return {
    join(indexA, indexB) {
      const a = root(indexA);
      const b = root(indexB);
      if (a === b) {
        return true;
      }
      if (refusedBy.get(a)?.has(b) === true) {
        return false;
      }
      if (!fits(a, b)) {
        refusals(a).add(b);
        refusals(b).add(a);
        return false;
      }
      unite(a, b);
      return true;
    },
  };
}
