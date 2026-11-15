/**
 * The strict reader of the piles the Lineage mockup's script draws: the head's,
 * hanging from the top of the conversation's gutter, and the foot's, in the
 * gutter of the stack laid over the conversation's foot.
 *
 * The script also lays a copy of that stack at the end of the conversation,
 * hidden, so that the newest line stays readable above it (`.e-overlay-spacer`).
 * The copy holds a second foot pile. It is read too and must be the same as the
 * one shown, or the page is refused.
 *
 * It names every kind of part a pile may hold, a course and a brick in each of
 * its looks, and fails on any other, naming what it met: a part of the exact
 * count (a slab or a bar of a hundred) is refused, so a page drawn the other
 * way is never read as a growing pile.
 *
 * Owns: reading one drawn pile, finding the two on a page, and checking a
 * page drew the piles its conversation must have.
 * Delegates: the stand-in document and its pixel values, to `mockup.ts`.
 */

import { ToolError } from "./git.ts";
import { need, px, rectOf, type Rect, type StandInElement } from "./mockup.ts";

/** The looks a brick wears, by the class the script gives it. */
const BRICK_LOOKS = {
  "e-brick-dropped": "dropped",
  "e-brick-own": "own",
  "e-c0": "c0",
  "e-c1": "c1",
  "e-c2": "c2",
} as const;

/** A brick's look: a dropped message's outline, the reader's own, or another member's colour. */
export type BrickLook = (typeof BRICK_LOOKS)[keyof typeof BRICK_LOOKS];

/** Every look a brick may wear, in the order the reader names them. */
export const BRICK_LOOK_NAMES: readonly BrickLook[] =
  Object.values(BRICK_LOOKS);

/** One brick as the script drew it: its rectangle, and its look. */
export type DrawnBrick = readonly [
  left: number,
  top: number,
  width: number,
  height: number,
  look: BrickLook,
];

/** One pile as the script drew it. */
export interface DrawnPile {
  /** What the pile says it counts (`data-messages`). */
  readonly messages: number;
  /** The box's height. */
  readonly height: number;
  /** The courses in the order drawn, from the top. */
  readonly courses: readonly Rect[];
  /** The bricks in the order drawn. */
  readonly bricks: readonly DrawnBrick[];
}

/** The two piles of a drawn page; null where the script drew none. */
export interface DrawnPiles {
  readonly head: DrawnPile | null;
  readonly foot: DrawnPile | null;
}

const PILE_CLASS = "e-pile";
const PLACE_PATTERN = /^(\d+) courses\/(\d+) bricks$/u;

/**
 * The pile's box's width, from the stylesheet's `.e-pile` rule, which sets
 * it and not the script. The stylesheet's SHA-256 is in the generated file's
 * header, so a change to the rule fails `--check` until this is read again.
 */
const PILE_BOX_WIDTH = 14;

/**
 * `rect`, when it lies inside a box `PILE_BOX_WIDTH` wide and `height` high.
 *
 * @throws ToolError naming the part and its rectangle when it does not.
 */
function insideBox(rect: Rect, height: number, what: string): Rect {
  const [left, top, width, tall] = rect;
  if (
    left < 0 ||
    top < 0 ||
    left + width > PILE_BOX_WIDTH ||
    top + tall > height
  ) {
    throw new ToolError(
      `${what} at [${rect.join(", ")}] lies outside the pile's box, ${String(PILE_BOX_WIDTH)} wide and ${String(height)} high`,
    );
  }
  return rect;
}

/** The one look among `element`'s classes. */
function lookOf(element: StandInElement, where: string): BrickLook {
  const looks = Object.entries(BRICK_LOOKS)
    .filter(([name]) => element.classList.contains(name))
    .map(([, look]) => look);
  const [look] = looks;
  if (look === undefined || looks.length > 1) {
    throw new ToolError(
      `${where} holds a brick of class "${element.className}", which names ${String(looks.length)} of the looks ${Object.keys(BRICK_LOOKS).join(", ")}, not one`,
    );
  }
  return look;
}

/**
 * What the script set on one drawn pile (`.e-pile`).
 *
 * @throws ToolError when it holds a part that is neither a course nor a
 * brick, a course after a brick, a brick with no look or two, a part that
 * holds anything, a part outside the pile's box, no brick at all, or a count
 * of courses and bricks other than the one it says.
 */
export function readPile(pile: StandInElement): DrawnPile {
  const where = `the pile "${pile.className}"`;
  if (!pile.classList.contains(PILE_CLASS)) {
    throw new ToolError(`${where} is not of class ${PILE_CLASS}`);
  }
  const height = px(pile, "height");
  const courses: Rect[] = [];
  const bricks: DrawnBrick[] = [];
  for (const part of pile.children) {
    if (part.children.length > 0) {
      throw new ToolError(
        `${where}'s part "${part.className}" holds something`,
      );
    }
    if (part.classList.contains("e-course")) {
      if (bricks.length > 0) {
        throw new ToolError(`${where} draws a course after a brick`);
      }
      courses.push(insideBox(rectOf(part), height, `${where}'s course`));
    } else if (part.classList.contains("e-brick")) {
      bricks.push([
        ...insideBox(rectOf(part), height, `${where}'s brick`),
        lookOf(part, where),
      ]);
    } else {
      throw new ToolError(
        `${where} holds an element of class "${part.className}", which is none of e-course, e-brick`,
      );
    }
  }
  if (bricks.length === 0) {
    throw new ToolError(`${where} draws no brick`);
  }
  const place = need(pile.getAttribute("data-place"), `data-place on ${where}`);
  const said = PLACE_PATTERN.exec(place);
  if (
    said === null ||
    Number(said[1]) !== courses.length ||
    Number(said[2]) !== bricks.length
  ) {
    throw new ToolError(
      `${where} says "${place}" and draws ${String(courses.length)} courses and ${String(bricks.length)} bricks`,
    );
  }
  const messages = need(
    pile.getAttribute("data-messages"),
    `data-messages on ${where}`,
  );
  if (!/^\d+$/u.test(messages)) {
    throw new ToolError(`${where} says it counts "${messages}"`);
  }
  return {
    messages: Number(messages),
    height,
    courses,
    bricks,
  };
}

/** Whether `element` stands inside an element of class `name`. */
function isInside(element: StandInElement, name: string): boolean {
  for (let up = element.parentNode; up !== null; up = up.parentNode) {
    if (up.classList.contains(name)) {
      return true;
    }
  }
  return false;
}

/**
 * The head's pile and the foot's on a drawn page.
 *
 * @throws ToolError when a pile is neither the head's nor the foot's, when
 * there is more than one head, more than one foot shown or more than one in
 * the hidden copy, a foot shown without its copy or the other way, or a copy
 * that differs from the foot shown; and whatever `readPile` throws.
 */
export function readPiles(page: StandInElement): DrawnPiles {
  const heads: StandInElement[] = [];
  const feet: StandInElement[] = [];
  const copies: StandInElement[] = [];
  for (const pile of page.querySelectorAll(`.${PILE_CLASS}`)) {
    const isHead = pile.classList.contains("e-pile-head");
    const isFoot = pile.classList.contains("e-pile-foot");
    if (isHead === isFoot) {
      throw new ToolError(
        `the page holds a pile of class "${pile.className}", which is not one of e-pile-head, e-pile-foot`,
      );
    }
    if (isHead) {
      heads.push(pile);
    } else if (isInside(pile, "e-overlay-spacer")) {
      copies.push(pile);
    } else {
      feet.push(pile);
    }
  }
  if (heads.length > 1 || feet.length > 1 || copies.length > 1) {
    throw new ToolError(
      `the page draws ${String(heads.length)} head piles, ${String(feet.length)} foot piles and ${String(copies.length)} hidden copies of the foot's, not one of each at most`,
    );
  }
  const [head] = heads;
  const [foot] = feet;
  const [copy] = copies;
  if ((foot === undefined) !== (copy === undefined)) {
    throw new ToolError(
      "the page draws a foot pile without its hidden copy, or a copy without the foot",
    );
  }
  const footRead = foot === undefined ? null : readPile(foot);
  if (
    copy !== undefined &&
    JSON.stringify(readPile(copy)) !== JSON.stringify(footRead)
  ) {
    throw new ToolError(
      "the hidden copy of the foot's pile is not the foot's pile shown",
    );
  }
  return {
    head: head === undefined ? null : readPile(head),
    foot: footRead,
  };
}

/**
 * `piles`, when the script drew the piles a conversation of `lineCount`
 * lines must have with the view's last line at `lastIndexInView` (null for
 * the newest): a head whenever there are lines, and a foot exactly when a
 * line stands below the view.
 *
 * @throws ToolError naming the pile missing, or the foot drawn with no line
 * below the view.
 */
export function requirePiles(
  piles: DrawnPiles,
  lineCount: number,
  lastIndexInView: number | null,
): DrawnPiles {
  const what = `${String(lineCount)} lines seen from ${String(lastIndexInView)}`;
  if (lineCount > 0 && piles.head === null) {
    throw new ToolError(`the script drew no head pile for ${what}`);
  }
  const hasLinesBelow =
    lastIndexInView !== null && lastIndexInView < lineCount - 1;
  if (hasLinesBelow !== (piles.foot !== null)) {
    throw new ToolError(
      `the script drew ${piles.foot === null ? "no" : "a"} foot pile for ${what}`,
    );
  }
  return piles;
}
