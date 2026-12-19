/**
 * A room forming: which of the empty places around the reader's own each of
 * its people takes, and when, as their bricks fall in one after another.
 */

/** The places in the order they are taken, those next to the reader's own first. */
const TAKEN_IN_ORDER = [
  8, 2, 6, 12, 11, 13, 3, 1, 16, 18, 0, 4, 5, 9, 10, 14, 15, 17, 19,
] as const;

/** Someone who comes into a place, `delayMs` after the first. */
export interface Comer<P> {
  readonly person: P;
  readonly delayMs: number;
}

/** How closely the bricks follow each other. */
export interface FormingPace {
  /** The most one waits for the one before it. */
  readonly everyMs: number;
  /** How long after the first the last one comes, at most. */
  readonly withinMs: number;
}

/** Who comes into each of the first `places` places. People past the last place are not shown. */
export function comersByPlace<P>(
  people: readonly P[],
  places: number,
  { everyMs, withinMs }: FormingPace,
): ReadonlyMap<number, Comer<P>> {
  const taken = TAKEN_IN_ORDER.filter((place) => place < places);
  const coming = people.slice(0, taken.length);
  const apart = Math.min(everyMs, withinMs / Math.max(1, coming.length - 1));
  const comers = new Map<number, Comer<P>>();
  coming.forEach((person, i) => {
    const place = taken[i];
    if (place !== undefined) {
      comers.set(place, { person, delayMs: Math.round(i * apart) });
    }
  });
  return comers;
}
