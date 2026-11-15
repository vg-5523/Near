/**
 * Sections B and C of spec 001's calculation 2 for each room handed in: its
 * parts, who of each part of two or more stays (`whoStays`), and who is out
 * for width.
 *
 * A room's members the free run put in one group are a part. A member alone of
 * their room in a free-run group that cannot take them is excepted and goes
 * with their nearest room-mate's part, on the conditions of `partsOf`. Out
 * for width are everyone rule C puts out and every held member who is not
 * back: back is a kept member of a part of their own room whose kept members
 * include someone of that room not held for width. Kept members who are all
 * held for width are not their room, and are out for width too.
 *
 * Handed indices and the distance table, never a position, so it cannot
 * measure.
 *
 * Owns: the parts of a room, and who is back.
 * Delegates: who of one part stays, to `whoStays` in `width.ts`.
 */

import type { EligibleUser } from "./eligibility.ts";
import type { RoomsNow } from "./groups.ts";
import { groupIndexOf, membersOf, type StepsResult } from "./group-steps.ts";
import type { PairDistances } from "./pair-distances.ts";
import { whoStays, type WidthLimits } from "./width.ts";

/** What the calculation knows of one user's room, by index. */
export interface Seat {
  /** Their room's rank, or null when they are in no room. */
  readonly rank: number | null;
  /** Held for width, in a room. */
  readonly isHeld: boolean;
  /** On their way out of the room they are in, held for width or not. */
  readonly isOnWayOut: boolean;
  readonly isLive: boolean;
  /** Their draw score in their room, or null when none is handed in. */
  readonly drawScore: number | null;
}

/** Each user's seat, by index, read from `rooms`; ids it names that are not among the users are never read. */
export function seatsOf(
  ordered: readonly EligibleUser[],
  rooms: RoomsNow | undefined,
): Seat[] {
  return ordered.map(({ userId }) => {
    const rank = rooms?.roomRankOf.get(userId) ?? null;
    const isHeld = rank !== null && rooms?.heldForWidthIds.has(userId) === true;
    return {
      rank,
      isHeld,
      isOnWayOut:
        rank !== null && (isHeld || rooms?.heldIds.has(userId) === true),
      isLive: rooms?.liveIds.has(userId) === true,
      drawScore:
        rank === null ? null : (rooms?.drawScoreOf?.get(userId) ?? null),
    };
  });
}

/**
 * Who is out for width when no group is wider than the take width: each
 * held member whose free-run group holds no member of their room who is not
 * held, those the free run left unplaced included.
 */
export function heldWithNoRoomMate(
  free: StepsResult,
  seats: readonly Seat[],
): number[] {
  const groupOf = groupIndexOf(free, seats.length);
  const backIn = new Set<string>();
  seats.forEach((seat, index) => {
    const group = groupOf[index] ?? -1;
    if (seat.rank !== null && !seat.isHeld && group !== -1) {
      backIn.add(`${String(group)}:${String(seat.rank)}`);
    }
  });
  const out: number[] = [];
  seats.forEach((seat, index) => {
    const group = groupOf[index] ?? -1;
    if (
      seat.isHeld &&
      (group === -1 || !backIn.has(`${String(group)}:${String(seat.rank)}`))
    ) {
      out.push(index);
    }
  });
  return out;
}

/** What parts and rule C give the second run. */
export interface Decided {
  /** Each part's kept members, for each part whose kept members include someone not held for width. */
  readonly keptParts: readonly (readonly number[])[];
  /** Everyone rule C puts out, and every held member who is not back. */
  readonly outForWidth: readonly number[];
}

/** Sections B and C: each room's parts, and who of each part of two or more stays. */
export function whoStaysInEachPart(
  free: StepsResult,
  seats: readonly Seat[],
  limits: WidthLimits,
  ordered: readonly EligibleUser[],
  distances: PairDistances,
): Decided {
  const groupOf = groupIndexOf(free, seats.length);
  const ids = ordered.map((user) => user.userId);
  const keptParts: number[][] = [];
  const outForWidth: number[] = [];
  for (const members of roomsOf(seats).values()) {
    const room = countedOf(members, seats);
    for (const part of partsOf(members, free, groupOf, limits, distances)) {
      const decided =
        part.length >= 2
          ? whoStays(
              {
                memberIndices: part,
                heldIndices: new Set(part.filter((i) => seats[i]?.isHeld)),
                onWayOutIndices: new Set(
                  part.filter((i) => seats[i]?.isOnWayOut),
                ),
                liveIndices: new Set(part.filter((i) => seats[i]?.isLive)),
                drawScores: drawScoresOf(part, seats),
                roomCounted: room.counted,
                roomHasLive: room.hasLive,
              },
              ids,
              limits,
              distances,
            )
          : { kept: [], leftAlone: part[0] ?? null, putOut: [] };
      outForWidth.push(...decided.putOut);
      // Held members are back only as kept members beside someone of their
      // room who is not held; kept members who are all held are not their room.
      if (decided.kept.some((i) => seats[i]?.isHeld === false)) {
        keptParts.push([...decided.kept]);
      } else {
        outForWidth.push(...decided.kept);
      }
      const alone = decided.leftAlone;
      if (alone !== null && seats[alone]?.isHeld === true) {
        outForWidth.push(alone);
      }
    }
  }
  return { keptParts, outForWidth };
}

/** Each room's members, by rank, each list in id order. */
function roomsOf(seats: readonly Seat[]): Map<number, number[]> {
  const rooms = new Map<number, number[]>();
  seats.forEach((seat, index) => {
    if (seat.rank !== null) {
      const members = rooms.get(seat.rank) ?? [];
      members.push(index);
      rooms.set(seat.rank, members);
    }
  });
  return rooms;
}

/** A room's counted members for the second pass: its members not held for width with the app open, or all its members not held for width when none of them has. */
function countedOf(
  members: readonly number[],
  seats: readonly Seat[],
): { readonly counted: number; readonly hasLive: boolean } {
  const notHeld = members.filter((i) => seats[i]?.isHeld === false);
  const live = notHeld.filter((i) => seats[i]?.isLive === true).length;
  return { counted: live > 0 ? live : notHeld.length, hasLive: live > 0 };
}

/** The draw scores of a part's members, by index, or null when none is handed in. */
function drawScoresOf(
  part: readonly number[],
  seats: readonly Seat[],
): Map<number, number> | null {
  const scores = new Map<number, number>();
  for (const index of part) {
    const score = seats[index]?.drawScore ?? null;
    if (score !== null) {
      scores.set(index, score);
    }
  }
  return scores.size === 0 ? null : scores;
}

/**
 * Section B: one room's members divided into parts, each in id order. The
 * members the free run put in one group are a part. A member alone of their
 * room in their free-run group, more than the take width from some member of
 * it, is excepted: they go with the part of their nearest room-mate whom the
 * free run placed, if that part has two or more and they are within the
 * limit of every member of it. An excepted member whose nearest placed
 * room-mate is excepted too is linked to them, if the two are within the
 * limit of each other, and such links chain. A member who reaches a part of
 * two or more through a chain joins it only if they too are within the
 * limit of every member of it as the free run's groups made it; the members
 * of a chain who join no part stay one part, linked as the chain links them.
 * Everyone else alone of their room in a group, and everyone unplaced, is a
 * part of one.
 */
function partsOf(
  members: readonly number[],
  free: StepsResult,
  groupOf: Int32Array,
  limits: WidthLimits,
  distances: PairDistances,
): number[][] {
  const byGroup = new Map<number, number[]>();
  const firstParts: number[][] = [];
  const partOf = new Map<number, number>();
  for (const index of members) {
    const group = groupOf[index] ?? -1;
    const shared = group === -1 ? undefined : byGroup.get(group);
    if (shared === undefined) {
      const part = [index];
      partOf.set(index, firstParts.length);
      firstParts.push(part);
      if (group !== -1) {
        byGroup.set(group, part);
      }
    } else {
      partOf.set(index, partOf.get(shared[0] ?? -1) ?? -1);
      shared.push(index);
    }
  }

  const excepted = new Set<number>();
  for (const index of members) {
    const group = groupOf[index] ?? -1;
    const draft = group === -1 ? undefined : free.drafts[group];
    if (
      draft !== undefined &&
      byGroup.get(group)?.length === 1 &&
      membersOf(draft).some(
        (other) =>
          other !== index &&
          distances.between(index, other) > limits.takeWidthM,
      )
    ) {
      excepted.add(index);
    }
  }

  const parent = firstParts.map((_, i) => i);
  const root = (i: number): number => {
    let at = i;
    while ((parent[at] ?? at) !== at) {
      at = parent[at] ?? at;
    }
    return at;
  };
  const unite = (a: number, b: number): void => {
    parent[root(partOf.get(a) ?? -1)] = root(partOf.get(b) ?? -1);
  };
  const fitsAll = (index: number, part: readonly number[]): boolean =>
    part.every((other) => distances.between(index, other) <= limits.limitM);

  // Each excepted member's way in: straight into the part of their nearest
  // placed room-mate, or through that room-mate when they are excepted too.
  const straightInto = new Map<number, number[]>();
  const through = new Map<number, number>();
  for (const index of excepted) {
    const nearest = nearestPlacedRoomMate(index, members, groupOf, distances);
    if (nearest === null) {
      continue;
    }
    const target = firstParts[partOf.get(nearest) ?? -1] ?? [];
    if (target.length >= 2) {
      if (fitsAll(index, target)) {
        straightInto.set(index, target);
      }
    } else if (
      excepted.has(nearest) &&
      distances.between(index, nearest) <= limits.limitM
    ) {
      through.set(index, nearest);
    }
  }

  /** The part of two or more the chain from `index` leads into, or null when it leads into none. */
  const reachedFrom = (index: number): number[] | null => {
    const seen = new Set<number>();
    let at: number | undefined = index;
    while (at !== undefined && !seen.has(at)) {
      seen.add(at);
      const part = straightInto.get(at);
      if (part !== undefined) {
        return part;
      }
      at = through.get(at);
    }
    return null;
  };

  const joined = new Set<number>();
  for (const index of excepted) {
    const part = reachedFrom(index);
    if (
      part !== null &&
      (straightInto.has(index) || fitsAll(index, part)) &&
      part[0] !== undefined
    ) {
      unite(index, part[0]);
      joined.add(index);
    }
  }
  for (const [index, mate] of through) {
    if (!joined.has(index) && !joined.has(mate)) {
      unite(index, mate);
    }
  }

  const parts = new Map<number, number[]>();
  for (const index of members) {
    const key = root(partOf.get(index) ?? -1);
    const part = parts.get(key) ?? [];
    part.push(index);
    parts.set(key, part);
  }
  return [...parts.values()];
}

/** The nearest other member of the room whom the free run placed in some group, the lower id on a tie; null when there is none. */
function nearestPlacedRoomMate(
  index: number,
  members: readonly number[],
  groupOf: Int32Array,
  distances: PairDistances,
): number | null {
  let nearest: { at: number; awayM: number } | null = null;
  for (const other of members) {
    if (other === index || (groupOf[other] ?? -1) === -1) {
      continue;
    }
    const awayM = distances.between(index, other);
    if (nearest === null || awayM < nearest.awayM) {
      nearest = { at: other, awayM };
    }
  }
  return nearest?.at ?? null;
}
