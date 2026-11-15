/**
 * What the sandbox draws, and tests read, off calculation 2's result: a
 * group's width and the two users farthest apart in it, and the pairs of users
 * standing within the link distance whom no group holds together.
 *
 * It is not part of the calculation: `formGroups` never calls it, and it
 * measures with `distanceM` itself.
 */

import type { EligibleUser } from "./eligibility.ts";
import type { GroupsResult } from "./groups.ts";
import { distanceM } from "./position.ts";
import { compareUserIds } from "./user-order.ts";

/** The two users of a group farthest apart, and how far. Returns `null` for fewer than two. */
export function farthestPair(users: readonly EligibleUser[]): {
  readonly userIdA: string;
  readonly userIdB: string;
  readonly widthM: number;
} | null {
  let found: { userIdA: string; userIdB: string; widthM: number } | null = null;
  for (let i = 0; i < users.length; i += 1) {
    for (let j = i + 1; j < users.length; j += 1) {
      const a = users[i];
      const b = users[j];
      if (a === undefined || b === undefined) {
        continue;
      }
      const widthM = distanceM(a.position, b.position);
      if (found === null || widthM > found.widthM) {
        const [first, second] =
          compareUserIds(a.userId, b.userId) <= 0 ? [a, b] : [b, a];
        found = { userIdA: first.userId, userIdB: second.userId, widthM };
      }
    }
  }
  return found;
}

/** The pairs of users within `linkDistanceM` of each other whom `result` puts in no common group, each pair and the list by id. */
export function partedPairs(
  users: readonly EligibleUser[],
  result: GroupsResult,
  linkDistanceM: number,
): readonly (readonly [string, string])[] {
  const groupOf = new Map<string, number>();
  result.groups.forEach((group, place) => {
    for (const member of group.members) {
      groupOf.set(member.userId, place);
    }
  });
  const sorted = [...users].sort((a, b) => compareUserIds(a.userId, b.userId));
  const pairs: (readonly [string, string])[] = [];
  for (let i = 0; i < sorted.length; i += 1) {
    for (let j = i + 1; j < sorted.length; j += 1) {
      const a = sorted[i];
      const b = sorted[j];
      if (a === undefined || b === undefined) {
        continue;
      }
      const groupA = groupOf.get(a.userId);
      const isTogether =
        groupA !== undefined && groupA === groupOf.get(b.userId);
      if (!isTogether && distanceM(a.position, b.position) <= linkDistanceM) {
        pairs.push([a.userId, b.userId]);
      }
    }
  }
  return pairs;
}
