/**
 * How a member is drawn on the room page, from the number the rest of the app
 * already gives their figure: its squares set in the middle of the tile, which
 * of them are white, and which of the four pairs of colours they wear.
 *
 * Centring makes some masks look the same, so which squares are white turns
 * with the number: that keeps most numbers looking different.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { BRICK_PEOPLE, BRICK_YOU, type BrickPair } from "../theme/tokens";
import { FIGURE_MASKS, figureOf } from "./figure";

/** The side of a tile's grid, in the units its squares are placed in: three squares of 6 with gaps of 1. */
export const LOOK_UNITS = 20;

/** The side of one square. */
export const LOOK_SQUARE = 6;

/** From one square to the next. */
const PITCH = 7;

/** One square of a person, placed from the grid's top left. */
export interface LookSquare {
  readonly left: number;
  readonly top: number;
  /** Whether it is white, and not in the person's own colour. */
  readonly isWhite: boolean;
}

/** How one person is drawn. */
export interface PersonLook {
  readonly squares: readonly LookSquare[];
  /** Which of `BRICK_PEOPLE` they wear. */
  readonly colour: number;
}

/** How far to move squares that span `places` so that they stand in the middle. */
function toMiddle(places: readonly number[]): number {
  const first = Math.min(...places) * PITCH;
  const last = Math.max(...places) * PITCH + LOOK_SQUARE;
  return (LOOK_UNITS - first - last) / 2;
}

const known = new Map<number, PersonLook>();

/** How the person with this figure number is drawn. The same object for the same number. */
export function personLook(number: number): PersonLook {
  const kept = known.get(number);
  if (kept !== undefined) {
    return kept;
  }
  const { cells } = figureOf(number);
  const right = toMiddle(cells.map((cell) => cell.column));
  const down = toMiddle(cells.map((cell) => cell.row));
  const white = cells.filter((cell) => cell.isColoured).length;
  const turn =
    (number % FIGURE_MASKS.length) + Math.floor(number / FIGURE_MASKS.length);
  const look: PersonLook = {
    squares: cells.map((cell, i) => ({
      left: cell.column * PITCH + right,
      top: cell.row * PITCH + down,
      isWhite: (i + turn) % cells.length < white,
    })),
    colour: number % BRICK_PEOPLE.length,
  };
  known.set(number, look);
  return look;
}

/** The colours a member wears on the reader's screen: the reader's own pair, or the one their figure number deals. */
export function pairOf(number: number, isReader: boolean): BrickPair {
  return isReader
    ? BRICK_YOU
    : (BRICK_PEOPLE[personLook(number).colour] ?? BRICK_PEOPLE[0]);
}

/** The places of somebody who voted: a head, shoulders and two legs. Nobody is told who, so every one is drawn the same. */
const VOTER_PLACES = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, 2],
  [2, 0],
  [2, 2],
] as const;

/** How somebody who voted is drawn: their head is white. */
export const VOTER_SQUARES: readonly LookSquare[] = VOTER_PLACES.map(
  ([row, column]) => ({
    left: column * PITCH,
    top: row * PITCH,
    isWhite: row === 0,
  }),
);
