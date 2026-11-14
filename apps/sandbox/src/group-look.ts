/**
 * What the ground and the side panel both read off a group: its colour, its
 * founding members and its joiners, and how a distance is written.
 *
 * A group's colour is given to the id of its lowest founding member the first
 * time the page sees that id, as a number: the lowest number no other id holds.
 * Number n has the hue n golden angles round, and the lightness alternates between
 * two steps. After each calculation the page lets go of the ids that lead no group
 * any more, so the numbers held stay as few as the groups on screen and their hues
 * stay apart. A group therefore keeps its colour for as long as its lowest founding
 * member stays the same; one whose lowest founding member changes and changes back
 * may come back in another colour. A colour is not a pure function of the id: it
 * depends on the order the page met the ids in. Both lightness steps are dark
 * enough for a label in the colour to read at least 3 to 1 against the white
 * ground at every hue.
 *
 * Owns: the colour numbers held, and the reading of a group's members.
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

/** Both at most 32%, where even yellow, the palest hue, is 3.45 to 1 against white. */
const LIGHTNESS_STEPS_PCT = [24, 32] as const;
const SATURATION_PCT = 75;
const GOLDEN_ANGLE_DEG = 137.508;

/** The colour number held by each lowest founding member's id. */
const numbersHeld = new Map<string, number>();

function colourOfNumber(n: number): string {
  const hue = (n * GOLDEN_ANGLE_DEG) % 360;
  const lightness =
    LIGHTNESS_STEPS_PCT[n % LIGHTNESS_STEPS_PCT.length] ??
    LIGHTNESS_STEPS_PCT[0];
  return `hsl(${hue.toFixed(1)} ${String(SATURATION_PCT)}% ${String(lightness)}%)`;
}

/**
 * The colour of the group whose lowest founding member has the id
 * `lowestFoundingMemberId`: the one that id holds, or, the first time the id is
 * seen, the colour of the lowest number no other id holds.
 */
export function groupColour(lowestFoundingMemberId: string): string {
  let n = numbersHeld.get(lowestFoundingMemberId);
  if (n === undefined) {
    const taken = new Set(numbersHeld.values());
    n = 0;
    while (taken.has(n)) {
      n += 1;
    }
    numbersHeld.set(lowestFoundingMemberId, n);
  }
  return colourOfNumber(n);
}

/**
 * Lets go of every id not in `leadingIds`, the ids that lead a group now, and
 * gives each of those that holds no number yet the lowest free one.
 */
export function keepGroupColours(leadingIds: Iterable<string>): void {
  const leading = new Set(leadingIds);
  for (const id of [...numbersHeld.keys()]) {
    if (!leading.has(id)) {
      numbersHeld.delete(id);
    }
  }
  for (const id of leading) {
    groupColour(id);
  }
}

/** Lets go of every id, so the next id seen gets number 0 again. */
export function forgetGroupColours(): void {
  numbersHeld.clear();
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
