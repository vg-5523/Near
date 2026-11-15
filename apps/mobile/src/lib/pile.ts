/**
 * The pile that counts a conversation beside its line: one brick for each of
 * the nine messages nearest the view, and above them courses that hold every
 * message further away, the first holding ten and each above it twice as many
 * as the one under it. The head's pile counts from the conversation's first
 * message to the last in view; the foot's holds those below the view, the same
 * way up.
 *
 * What counts is what the log counts (`isCountedMessage`): every line that is
 * not a marker, the reader's own lines that wait, were sent, were refused or
 * were not delivered among them. A line's number in the conversation is the
 * count of lines the log has dropped, plus its rank among the lines it counts,
 * from 1. The rule is asked afresh at every change and remembers nothing, so
 * when the log removes the reader's waiting line and appends its delivered
 * copy at the end, every line that stood between takes the number its new
 * rank gives.
 *
 * A brick's place, from 0 at the top left, three to a row, is
 * `(number - 1) mod 9`: it comes from its line's number and never from where
 * the brick stands among the nine. In the head, a place whose number is not
 * above the dropped count has no line: it is drawn as an empty outline.
 *
 * `pileOf` says what the two piles hold; `pileRects` says where each piece
 * stands, in layout units from the pile's box, every length from `PILE`.
 *
 * Owns: the rule from the log's lines, its dropped count and the view to the
 * two piles.
 *
 * It imports nothing from React Native or Expo and reads no clock, so it is
 * tested on its own.
 */

import { PILE } from "../theme/tokens";
import { isCountedMessage, type LogEntry } from "./messageLog";

/** How many messages nearest the view are bricks. */
const BRICKS = 9;

/** How many messages the course nearest the bricks holds. */
const FIRST_COURSE = 10;

/** How many times the course under it each course holds. */
const COURSE_GROWTH = 2;

/** The rows of the block of bricks, which keeps them all whenever it holds a brick. */
const BRICK_ROWS = BRICKS / PILE.brick.perRow;

/** One brick: the place its number gives, the number, and its line, or null when the log dropped it. */
export interface PileBrick {
  /** From 0 at the top left, `PILE.brick.perRow` to a row. */
  readonly place: number;
  /** The line's number in the whole conversation, from 1. */
  readonly number: number;
  /** The line, or null when the log has dropped it: an empty outline. */
  readonly line: LogEntry | null;
}

/** One course: how many messages it holds, of how many it can. */
export interface PileCourse {
  readonly count: number;
  readonly capacity: number;
}

/** What one pile holds. */
export interface Pile {
  /** Every message it counts, dropped ones included. */
  readonly messages: number;
  /** Nearest the bricks first, each holding twice the one before. */
  readonly courses: readonly PileCourse[];
  /** The bricks, the lowest number first. */
  readonly bricks: readonly PileBrick[];
}

/** The two piles: null where there is no line of the log to count. */
export interface Piles {
  readonly head: Pile | null;
  readonly foot: Pile | null;
}

/** A rectangle from the pile's box's top left, in layout units. */
export interface PileRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** Where a pile's pieces stand. */
export interface PileLayout {
  /** The box's height. */
  readonly height: number;
  /** The courses from the top down: the largest first, the one nearest the bricks last. */
  readonly courses: readonly PileRect[];
  /** Each brick's rectangle, in the order of `Pile.bricks`. */
  readonly bricks: readonly {
    readonly brick: PileBrick;
    readonly rect: PileRect;
  }[];
}

/** The courses that hold `further` messages, nearest the bricks first. */
function coursesOf(further: number): readonly PileCourse[] {
  const courses: PileCourse[] = [];
  let left = further;
  let capacity = FIRST_COURSE;
  while (left > 0) {
    const count = Math.min(capacity, left);
    courses.push({ count, capacity });
    left -= count;
    capacity *= COURSE_GROWTH;
  }
  return courses;
}

/** A brick for `number`, whose line is `line`. */
function brickOf(number: number, line: LogEntry | null): PileBrick {
  return { place: (number - 1) % BRICKS, number, line };
}

/**
 * The head's pile and the foot's, for the log's `lines`, the count of lines
 * it has dropped before them, and the index in `lines` of the last line in
 * view, or null when the view is at the newest. An index that is not a whole
 * number inside `lines` is no view at all, as when the line in view has been
 * cut from the log: every line is in the head.
 *
 * The head holds the lines up to and including that index, with the dropped
 * ones counted before them, and its bricks are the nine with the highest
 * numbers. The foot holds the lines after it, and its bricks are the nine with
 * the lowest. A pile that holds no line of the log that counts is null.
 *
 * @throws RangeError when `droppedBefore` is not a whole number from 0.
 */
export function pileOf(
  lines: readonly LogEntry[],
  droppedBefore: number,
  lastIndexInView: number | null,
): Piles {
  if (!Number.isInteger(droppedBefore) || droppedBefore < 0) {
    throw new RangeError(
      `droppedBefore is ${String(droppedBefore)}, not a whole number from 0`,
    );
  }
  const cut =
    lastIndexInView !== null &&
    Number.isInteger(lastIndexInView) &&
    lastIndexInView >= 0 &&
    lastIndexInView < lines.length
      ? lastIndexInView + 1
      : lines.length;
  const above = lines.slice(0, cut).filter(isCountedMessage);
  const below = lines.slice(cut).filter(isCountedMessage);
  return {
    head: above.length === 0 ? null : headOf(above, droppedBefore),
    foot:
      below.length === 0
        ? null
        : footOf(below, droppedBefore + above.length + 1),
  };
}

/** The head's pile: `kept` numbered from `droppedBefore + 1`, the nine highest as bricks. */
function headOf(kept: readonly LogEntry[], droppedBefore: number): Pile {
  const messages = droppedBefore + kept.length;
  const brickCount = Math.min(BRICKS, messages);
  const bricks: PileBrick[] = [];
  for (
    let number = messages - brickCount + 1;
    number <= messages;
    number += 1
  ) {
    bricks.push(
      brickOf(
        number,
        number > droppedBefore
          ? (kept[number - droppedBefore - 1] ?? null)
          : null,
      ),
    );
  }
  return { messages, courses: coursesOf(messages - brickCount), bricks };
}

/** The foot's pile: `below` numbered from `firstNumber`, the nine lowest as bricks. */
function footOf(below: readonly LogEntry[], firstNumber: number): Pile {
  const brickCount = Math.min(BRICKS, below.length);
  const bricks = below
    .slice(0, brickCount)
    .map((line, index) => brickOf(firstNumber + index, line));
  return {
    messages: below.length,
    courses: coursesOf(below.length - brickCount),
    bricks,
  };
}

/**
 * Where `pile`'s pieces stand in its box: from the top, the box's top space;
 * the courses, the largest first, each a course's pitch below the last; the
 * space under them when there are any; the block of bricks at its full rows;
 * the bottom space. A course is as long as it is full, never under its least.
 */
export function pileRects(pile: Pile): PileLayout {
  let y = PILE.space.top;
  const courses: PileRect[] = [];
  for (const course of [...pile.courses].reverse()) {
    courses.push({
      left: 0,
      top: y,
      width: Math.max(
        PILE.course.minLength,
        Math.round(PILE.width * (course.count / course.capacity)),
      ),
      height: PILE.course.height,
    });
    y += PILE.course.pitch;
  }
  if (courses.length > 0) {
    y += PILE.space.underUpper;
  }
  const blockTop = y;
  const bricks = pile.bricks.map((brick) => ({
    brick,
    rect: {
      left: (brick.place % PILE.brick.perRow) * PILE.brick.pitchX,
      top:
        blockTop +
        Math.floor(brick.place / PILE.brick.perRow) * PILE.brick.pitchY,
      width: PILE.brick.size,
      height: PILE.brick.size,
    },
  }));
  if (pile.bricks.length > 0) {
    y += BRICK_ROWS * PILE.brick.pitchY;
  }
  return { height: y + PILE.space.bottom, courses, bricks };
}
