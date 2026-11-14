/**
 * What the ground and the side panel both read off a group: its colour, its
 * founding members and its joiners, and how a distance is written.
 *
 * A group's colour is given to the id of its lowest founding member the first
 * time the page sees that id: the next hue a golden angle on from the last, with
 * the lightness alternating between two steps. The page remembers it, so a group
 * keeps its colour for as long as that member stays the same and the page stays
 * open, whatever forms or dissolves around it. A colour is therefore not a pure
 * function of the id: it depends on the order the page met the ids in. Both
 * lightness steps are dark enough for a label in the colour to read at least 3 to
 * 1 against the white ground at every hue.
 *
 * Owns: the colours given so far, and the reading of a group's members.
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

/** Both at most 32%, where even yellow, the palest hue, is 3.2 to 1 against white. */
const LIGHTNESS_STEPS_PCT = [24, 32] as const;
const SATURATION_PCT = 75;
const GOLDEN_ANGLE_DEG = 137.508;

/** The colour given to each lowest founding member's id so far. */
const coloursGiven = new Map<string, string>();

/**
 * The colour of the group whose lowest founding member has the id
 * `lowestFoundingMemberId`: the one already given to that id, or the next in the
 * sequence the first time the id is seen.
 */
export function groupColour(lowestFoundingMemberId: string): string {
  const given = coloursGiven.get(lowestFoundingMemberId);
  if (given !== undefined) {
    return given;
  }
  const index = coloursGiven.size;
  const hue = (index * GOLDEN_ANGLE_DEG) % 360;
  const lightness =
    LIGHTNESS_STEPS_PCT[index % LIGHTNESS_STEPS_PCT.length] ??
    LIGHTNESS_STEPS_PCT[0];
  const colour = `hsl(${hue.toFixed(1)} ${String(SATURATION_PCT)}% ${String(lightness)}%)`;
  coloursGiven.set(lowestFoundingMemberId, colour);
  return colour;
}

/** Forgets every colour given, so the next id seen starts the sequence again. */
export function forgetGroupColours(): void {
  coloursGiven.clear();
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
