/**
 * What the ground and the side panel both read off a group: its colour, its
 * founding members and its joiners, and how a distance is written.
 *
 * A group's colour comes from the id of its lowest founding member, not from its
 * place in the result, so a group keeps its colour while that member stays the
 * same, whatever forms or dissolves around it. Hue and lightness both vary, so
 * that many groups on one screen stay apart.
 *
 * Owns: group colours and the reading of a group's members.
 */

import type { Group } from "@proximity/shared";

/** The calculation's result breaks a rule of its own output, so the page refuses to draw it. */
export class ResultMismatchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResultMismatchError";
  }
}

/** A member who joined a group in step 2a, with the join distance the calculation gave. */
export interface Joiner {
  readonly userId: string;
  readonly joinDistanceM: number;
}

const LIGHTNESS_STEPS_PCT = [30, 42, 54] as const;
const SATURATION_PCT = 75;
const FNV_OFFSET_BASIS = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
const HUE_BUCKETS = 360;

/** A 32-bit FNV-1a hash of `text`'s UTF-16 code units. */
function hashOf(text: string): number {
  let hash = FNV_OFFSET_BASIS;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), FNV_PRIME) >>> 0;
  }
  return hash;
}

/** The colour of the group whose lowest founding member has the id `lowestFoundingMemberId`. */
export function groupColour(lowestFoundingMemberId: string): string {
  const hash = hashOf(lowestFoundingMemberId);
  const hue = hash % HUE_BUCKETS;
  const lightness =
    LIGHTNESS_STEPS_PCT[
      Math.floor(hash / HUE_BUCKETS) % LIGHTNESS_STEPS_PCT.length
    ] ?? LIGHTNESS_STEPS_PCT[0];
  return `hsl(${String(hue)} ${String(SATURATION_PCT)}% ${String(lightness)}%)`;
}

/**
 * The id of `group`'s lowest founding member: the first founding member, since
 * members are listed by id.
 *
 * @throws ResultMismatchError when the group has no founding member, which the calculation never returns.
 */
export function lowestFoundingMemberId(group: Group): string {
  const first = group.members.find((member) => member.isFoundingMember);
  if (first === undefined) {
    throw new ResultMismatchError(
      "The calculation returned a group with no founding member.",
    );
  }
  return first.userId;
}

/** How many of `group`'s members are founding members. */
export function foundingMemberCount(group: Group): number {
  return group.members.filter((member) => member.isFoundingMember).length;
}

/**
 * `group`'s members who joined in step 2a, by id, each with its join distance.
 *
 * @throws ResultMismatchError when a member who is not a founding member has no join distance, which the calculation never returns.
 */
export function joinersOf(group: Group): Joiner[] {
  return group.members.flatMap((member) => {
    if (member.isFoundingMember) {
      return [];
    }
    if (member.joinDistanceM === null) {
      throw new ResultMismatchError(
        "The calculation returned a joined member with no join distance.",
      );
    }
    return [{ userId: member.userId, joinDistanceM: member.joinDistanceM }];
  });
}

/** A distance in metres as the page writes it: whole metres as they are, others to two decimals. */
export function formatMetres(m: number): string {
  return Number.isInteger(m) ? String(m) : m.toFixed(2);
}
