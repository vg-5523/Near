/**
 * A member's figure: the small shape of squares that stands for them in a room.
 *
 * A figure is drawn from one whole number. The number picks one of the dealt
 * masks, whether the shape stands on a bar, and which of the three person
 * colours its footing wears. `figureOf` says what is drawn and `figureRects`
 * says where, in layout units, at one of the widths of `FIGURE_SIZES`.
 *
 * The deal of the masks and the squeeze of a figure on a bar follow the Lineage
 * mockup's own arithmetic exactly, in its order of operations, so that the
 * rectangles equal the mockup's to the last bit.
 *
 * Owns: the deal of the masks, and the rule from a number to a figure.
 */

import { FIGURE_SIZES, STROKE, type FigureWidth } from "../theme/tokens";
import type { Rect } from "./rect";

/** The colours a figure can wear: the palette's `person0` to `person2`. */
const COLOURS = [0, 1, 2] as const;

/** How many colours a figure can wear. */
const FIGURE_COLOURS = COLOURS.length;

/** How many series the masks are drawn in: standing alone, and on a bar. */
const FIGURE_SERIES = 2;

/** Which of the palette's person colours a figure wears. */
export type FigureColour = (typeof COLOURS)[number];

/** The side of the grid a mask is drawn on, in squares. */
const GRID = 3;

/** The sizes a mask may have, in squares, in the order the deal takes them. */
const MASK_SIZES = [3, 4, 5, 6] as const;

/** The bit of a mask that holds the square at `row`, `column`. */
function bit(row: number, column: number): number {
  return 1 << (row * GRID + column);
}

/** Whether `mask` holds the square at `row`, `column`. */
function has(mask: number, row: number, column: number): boolean {
  return (mask & bit(row, column)) !== 0;
}

/** `mask` turned a quarter. */
function turned(mask: number): number {
  let out = 0;
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (has(mask, r, c)) out |= bit(c, GRID - 1 - r);
    }
  }
  return out;
}

/** `mask` mirrored left to right. */
function mirrored(mask: number): number {
  let out = 0;
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (has(mask, r, c)) out |= bit(r, GRID - 1 - c);
    }
  }
  return out;
}

/** How many squares `mask` holds. */
function squareCount(mask: number): number {
  let n = 0;
  let m = mask;
  while (m !== 0) {
    n += m & 1;
    m >>= 1;
  }
  return n;
}

/** Whether every square of `mask` touches another side to side, so the shape reads as one piece. */
function isConnected(mask: number): boolean {
  let start = 0;
  while ((mask & (1 << start)) === 0) start++;
  let seen = 1 << start;
  const stack = [start];
  for (let i = stack.pop(); i !== undefined; i = stack.pop()) {
    const r = Math.floor(i / GRID);
    const c = i % GRID;
    const neighbours = [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ] as const;
    for (const [nr, nc] of neighbours) {
      if (nr < 0 || nr > GRID - 1 || nc < 0 || nc > GRID - 1) continue;
      const j = nr * GRID + nc;
      if ((mask & (1 << j)) !== 0 && (seen & (1 << j)) === 0) {
        seen |= 1 << j;
        stack.push(j);
      }
    }
  }
  return seen === mask;
}

/** `mask` moved up and left as far as it goes, so a shape and its copy one row lower compare equal. */
function cornered(mask: number): number {
  const topRow = bit(0, 0) | bit(0, 1) | bit(0, 2);
  const leftColumn = bit(0, 0) | bit(1, 0) | bit(2, 0);
  let m = mask;
  while ((m & topRow) === 0) m >>= GRID;
  while ((m & leftColumn) === 0) m = (m & ~leftColumn) >> 1;
  return m;
}

/** The one mask that stands for `mask` however it is moved, turned or mirrored. */
function freeShape(mask: number): number {
  let best = cornered(mask);
  let x = mask;
  for (let i = 0; i < 4; i++) {
    x = turned(x);
    best = Math.min(best, cornered(x), cornered(mirrored(x)));
  }
  return best;
}

/** How far a mask's squares sit from the grid's middle, on average; smaller is nearer. */
function offCentre(mask: number): number {
  let sumRow = 0;
  let sumColumn = 0;
  let n = 0;
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (has(mask, r, c)) {
        sumRow += r;
        sumColumn += c;
        n++;
      }
    }
  }
  return Math.abs(sumRow / n - 1) + Math.abs(sumColumn / n - 1);
}

/** One free shape and every placement of it on the grid. */
interface ShapeClass {
  readonly size: number;
  readonly placements: number[];
}

/**
 * The masks in the order they are dealt: first one placement of each free
 * shape, nearest the middle, taking the sizes in turn (3, 4, 5, 6, 3, 4, ...);
 * then each shape's next placement, again taking the shapes in turn.
 */
function dealMasks(): readonly number[] {
  const classes = new Map<number, ShapeClass>();
  for (let m = 1; m < 1 << (GRID * GRID); m++) {
    const k = squareCount(m);
    if (k < Math.min(...MASK_SIZES) || k > Math.max(...MASK_SIZES)) continue;
    if (!isConnected(m)) continue;
    const f = freeShape(m);
    const found = classes.get(f);
    if (found === undefined) classes.set(f, { size: k, placements: [m] });
    else found.placements.push(m);
  }
  const bySize = new Map<number, ShapeClass[]>(MASK_SIZES.map((s) => [s, []]));
  for (const f of [...classes.keys()].sort((a, b) => a - b)) {
    const cl = classes.get(f);
    if (cl === undefined) continue;
    cl.placements.sort((a, b) => offCentre(a) - offCentre(b) || a - b);
    bySize.get(cl.size)?.push(cl);
  }
  const order: ShapeClass[] = [];
  for (let i = 0; order.length < classes.size; i++) {
    for (const s of MASK_SIZES) {
      const cl = bySize.get(s)?.[i];
      if (cl !== undefined) order.push(cl);
    }
  }
  const out: number[] = [];
  for (let j = 0; ; j++) {
    let isAny = false;
    for (const cl of order) {
      const m = cl.placements[j];
      if (m !== undefined) {
        out.push(m);
        isAny = true;
      }
    }
    if (!isAny) break;
  }
  return out;
}

/** Every mask a figure can take, in the order they are dealt; a 1 bit is a square, bit `row * 3 + column`. */
export const FIGURE_MASKS: readonly number[] = dealMasks();

/**
 * How often `figureOf`'s rule repeats: every mask in both series, in every
 * colour. Masks and series repeat every `FIGURE_MASKS.length * FIGURE_SERIES`
 * and the colour every `FIGURE_COLOURS`, and the two share no factor, so each
 * number below this is a different look.
 */
export const FIGURE_FORMS =
  FIGURE_MASKS.length * FIGURE_SERIES * FIGURE_COLOURS;

/** One square of a figure, on its 3 by 3 grid from the top left. */
export interface FigureCell {
  readonly row: number;
  readonly column: number;
  /** Whether it wears the figure's colour. */
  readonly isColoured: boolean;
}

/** What a figure is: its squares, its colour, and whether it stands on a bar. */
export interface Figure {
  /** The number it was drawn from. */
  readonly number: number;
  /** Its squares in reading order. */
  readonly cells: readonly FigureCell[];
  readonly colour: FigureColour;
  readonly isOnBar: boolean;
}

/** How many of a figure's squares wear its colour: the last one of three, two of four or five, three of six. */
function colouredCount(squares: number): number {
  return squares === 3 ? 1 : Math.floor(squares / 2);
}

/**
 * The figure drawn from `number`, a whole number from 0.
 *
 * @throws RangeError when `number` is not a whole number from 0.
 */
export function figureOf(number: number): Figure {
  if (!Number.isSafeInteger(number) || number < 0) {
    throw new RangeError("a figure is drawn from a whole number from 0");
  }
  const mask = FIGURE_MASKS[number % FIGURE_MASKS.length] ?? 0;
  const squares: { row: number; column: number }[] = [];
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (has(mask, r, c)) squares.push({ row: r, column: c });
    }
  }
  const firstColoured = squares.length - colouredCount(squares.length);
  return {
    number,
    cells: squares.map((s, i) => ({ ...s, isColoured: i >= firstColoured })),
    colour: COLOURS[number % FIGURE_COLOURS] ?? COLOURS[0],
    isOnBar: Math.floor(number / FIGURE_MASKS.length) % FIGURE_SERIES === 1,
  };
}

/** One square's rectangle, and whether it wears the figure's colour. */
export interface FigureSquareRect extends Rect {
  readonly isColoured: boolean;
}

/** Where a figure's parts are drawn, from its box's top left. */
export interface FigureRects {
  /** The box's width and height. */
  readonly side: number;
  /** In the order of the figure's cells. */
  readonly squares: readonly FigureSquareRect[];
  /** The width of a square's outline, which only an away figure shows. */
  readonly squareOutline: number;
  /** The bar under the shape, or null when it stands on none. */
  readonly bar: Rect | null;
  /** The width of the bar's outline, which only an away figure shows; null when it stands on none. */
  readonly barOutline: number | null;
}

/**
 * Where `figure`'s squares and bar are drawn at `width`.
 *
 * On a bar the squares are squeezed by `(side - shrink - 1) / side`, with
 * `shrink = round(square / 2) + 1`, multiplied first and divided last, and
 * the bar fills the box's foot.
 */
export function figureRects(figure: Figure, width: FigureWidth): FigureRects {
  const { square, gap, awayOutline } = FIGURE_SIZES[width];
  const side = square * GRID + gap * (GRID - 1);
  const shrink = Math.round(square / 2) + 1;
  const squares = figure.cells.map((cell): FigureSquareRect => {
    const top = cell.row * (square + gap);
    return {
      left: cell.column * (square + gap),
      top: figure.isOnBar ? (top * (side - shrink - 1)) / side : top,
      width: square,
      height: figure.isOnBar ? (square * (side - shrink - 1)) / side : square,
      isColoured: cell.isColoured,
    };
  });
  return {
    side,
    squares,
    squareOutline: awayOutline,
    bar: figure.isOnBar
      ? { left: 0, top: side - shrink + 1, width: side, height: shrink - 1 }
      : null,
    barOutline: figure.isOnBar ? STROKE.hair : null,
  };
}
