/**
 * Who of one part of a room stays and who is put out for the room's width
 * (spec 001, calculation 2, "C. Who stays").
 *
 * A conflict is a pair of the part's members more than the limit apart, or
 * more than the take width apart when either of the two is held for width.
 * While a conflict is left among those staying, one member with a conflict is
 * put out, the first in this order: held for width; on their way out for
 * another reason; the larger total of distances to every member of the part,
 * rounded to the whole metre; more conflicts with those still staying; the
 * higher draw score; the lower id. Then, once, those put out are taken back in
 * the reverse of the order they went, each one who has no conflict with anyone
 * staying, those taken back before them included.
 *
 * When those the first pass puts out hold more than half of the room's
 * counted members, the part is worked again with one more key after the first
 * two: those the first pass did not put out go first. That answer is taken
 * only if those it does not put out hold more than half of the room's counted
 * members. A room's counted members are its members not held for width with
 * the app open, or all its members not held for width when none of them has.
 *
 * Handed indices, ids and the distance table, never a position, so it cannot
 * measure.
 *
 * Owns: the order people are put out in, and the second pass.
 * Invariants: everyone put out has a conflict with someone who stays, and
 * those who stay have no conflict among them. Every distance is asked for at
 * most once while the totals and the first counts are made, and each person
 * put out costs one more look at each member: nothing is counted again.
 */

import type { PairDistances } from "./pair-distances.ts";
import { compareUserIds } from "./user-order.ts";

/** One part of a room, as rule C reads it. */
export interface WidthPart {
  /** The part's members, as indices in id order. */
  readonly memberIndices: readonly number[];
  /** Held for width. */
  readonly heldIndices: ReadonlySet<number>;
  /** On their way out for another reason (in `heldIds`, not held for width). */
  readonly onWayOutIndices: ReadonlySet<number>;
  /** With the app open. */
  readonly liveIndices: ReadonlySet<number>;
  /** Each member's draw score, or null to let the id stand in. */
  readonly drawScores: ReadonlyMap<number, number> | null;
  /** Their room's counted members, the held for width left out, for the second pass. */
  readonly roomCounted: number;
  /** Whether their room has a member not held for width with the app open, for the second pass. */
  readonly roomHasLive: boolean;
}

/** The two distances of the width limit. */
export interface WidthLimits {
  /** `ROOM_WIDTH_LIMIT`. */
  readonly limitM: number;
  /** `ROOM_WIDTH_LIMIT` less `ROOM_WIDTH_MARGIN`. */
  readonly takeWidthM: number;
}

/** Who of a part stays, by index. */
export interface WhoStaysResult {
  /** Those staying, when two or more stay, in id order; empty when one or none does. */
  readonly kept: readonly number[];
  /** The one left staying, when only one is: a person with no room for this calculation, not put out. */
  readonly leftAlone: number | null;
  /** Those put out, in the order they went. */
  readonly putOut: readonly number[];
}

/** What one pass is handed: the part in local positions, with what was counted once. */
interface PassInput {
  readonly members: readonly number[];
  readonly isHeld: readonly boolean[];
  readonly isOnWayOut: readonly boolean[];
  readonly totals: readonly number[];
  readonly firstCounts: Int32Array;
  readonly scores: readonly (number | null)[];
  readonly ids: readonly string[];
  readonly conflicts: (a: number, b: number) => boolean;
}

/** Who of one part of a room stays and who is put out, by section "C. Who stays". Handed indices, ids and the table, never a position. */
export function whoStays(
  part: WidthPart,
  ids: readonly string[],
  limits: WidthLimits,
  distances: PairDistances,
): WhoStaysResult {
  const members = [...part.memberIndices].sort((a, b) => a - b);
  const isHeld = members.map((index) => part.heldIndices.has(index));
  const between = (a: number, b: number): number =>
    distances.between(members[a] ?? -1, members[b] ?? -1);
  /** How far apart two members may be: the take width when either is held for width. */
  const ceilingM = (a: number, b: number): number =>
    isHeld[a] === true || isHeld[b] === true
      ? limits.takeWidthM
      : limits.limitM;
  const conflicts = (a: number, b: number): boolean =>
    between(a, b) > ceilingM(a, b);

  // One pass over the pairs, in id order: each total is summed in id order of
  // the other member, and every first count of conflicts is made.
  const sums = members.map(() => 0);
  const firstCounts = new Int32Array(members.length);
  for (let a = 0; a < members.length; a += 1) {
    for (let b = a + 1; b < members.length; b += 1) {
      const distance = between(a, b);
      sums[a] = (sums[a] ?? 0) + distance;
      sums[b] = (sums[b] ?? 0) + distance;
      if (distance > ceilingM(a, b)) {
        firstCounts[a] = (firstCounts[a] ?? 0) + 1;
        firstCounts[b] = (firstCounts[b] ?? 0) + 1;
      }
    }
  }
  const input: PassInput = {
    members,
    isHeld,
    isOnWayOut: members.map(
      (index, i) => isHeld[i] !== true && part.onWayOutIndices.has(index),
    ),
    totals: sums.map((sum) => Math.round(sum)),
    firstCounts,
    scores: members.map((index) => part.drawScores?.get(index) ?? null),
    ids: members.map((index) => ids[index] ?? ""),
    conflicts,
  };

  const first = onePass(input, null);
  const isCounted = (i: number): boolean =>
    isHeld[i] !== true &&
    (!part.roomHasLive || part.liveIndices.has(members[i] ?? -1));
  const countedOf = (locals: readonly number[]): number =>
    locals.filter(isCounted).length;
  if (2 * countedOf(first.putOut) <= part.roomCounted) {
    return inIndices(first, members);
  }
  const firstStayers = new Set(first.staying);
  const second = onePass(input, firstStayers);
  if (2 * countedOf(second.staying) > part.roomCounted) {
    return inIndices(second, members);
  }
  return inIndices(first, members);
}

/** One pass of rule C over local positions; `goFirst`, in the second pass, holds those the first pass did not put out. */
function onePass(
  input: PassInput,
  goFirst: ReadonlySet<number> | null,
): { readonly staying: number[]; readonly putOut: number[] } {
  const count = input.members.length;
  const counts = Int32Array.from(input.firstCounts);
  const isStaying = Array.from({ length: count }, () => true);
  const wentOut: number[] = [];
  const goesBefore = (a: number, b: number): boolean =>
    isBefore(input, counts, goFirst, a, b);

  for (;;) {
    let pick = -1;
    for (let i = 0; i < count; i += 1) {
      if (
        isStaying[i] === true &&
        (counts[i] ?? 0) > 0 &&
        (pick === -1 || goesBefore(i, pick))
      ) {
        pick = i;
      }
    }
    if (pick === -1) {
      break;
    }
    isStaying[pick] = false;
    wentOut.push(pick);
    for (let i = 0; i < count; i += 1) {
      if (isStaying[i] === true && input.conflicts(pick, i)) {
        counts[i] = (counts[i] ?? 0) - 1;
      }
    }
  }

  // The taking back: once, in the reverse of the order they went.
  for (let at = wentOut.length - 1; at >= 0; at -= 1) {
    const candidate = wentOut[at] ?? -1;
    let fits = true;
    for (let i = 0; i < count && fits; i += 1) {
      if (isStaying[i] === true && input.conflicts(candidate, i)) {
        fits = false;
      }
    }
    if (fits) {
      isStaying[candidate] = true;
    }
  }

  const staying: number[] = [];
  for (let i = 0; i < count; i += 1) {
    if (isStaying[i] === true) {
      staying.push(i);
    }
  }
  return {
    staying,
    putOut: wentOut.filter((i) => isStaying[i] !== true),
  };
}

/** Whether `a` is put out before `b`, by rule C's order: each key in turn, the larger first. */
function isBefore(
  input: PassInput,
  counts: Int32Array,
  goFirst: ReadonlySet<number> | null,
  a: number,
  b: number,
): boolean {
  const held =
    Number(input.isHeld[a] === true) - Number(input.isHeld[b] === true);
  if (held !== 0) {
    return held > 0;
  }
  const onWayOut =
    Number(input.isOnWayOut[a] === true) - Number(input.isOnWayOut[b] === true);
  if (onWayOut !== 0) {
    return onWayOut > 0;
  }
  if (goFirst !== null) {
    const first = Number(goFirst.has(a)) - Number(goFirst.has(b));
    if (first !== 0) {
      return first > 0;
    }
  }
  const total = (input.totals[a] ?? 0) - (input.totals[b] ?? 0);
  if (total !== 0) {
    return total > 0;
  }
  const conflicts = (counts[a] ?? 0) - (counts[b] ?? 0);
  if (conflicts !== 0) {
    return conflicts > 0;
  }
  const scoreA = input.scores[a] ?? null;
  const scoreB = input.scores[b] ?? null;
  if (scoreA !== null && scoreB !== null && scoreA !== scoreB) {
    return scoreA > scoreB;
  }
  return compareUserIds(input.ids[a] ?? "", input.ids[b] ?? "") < 0;
}

/** A pass's answer in the calculation's indices. */
function inIndices(
  pass: {
    readonly staying: readonly number[];
    readonly putOut: readonly number[];
  },
  members: readonly number[],
): WhoStaysResult {
  const toIndex = (i: number): number => members[i] ?? -1;
  return {
    kept: pass.staying.length >= 2 ? pass.staying.map(toIndex) : [],
    leftAlone:
      pass.staying.length === 1 ? toIndex(pass.staying[0] ?? -1) : null,
    putOut: pass.putOut.map(toIndex),
  };
}
