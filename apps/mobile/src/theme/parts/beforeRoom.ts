/**
 * The pages with no room's own measures, in density-independent pixels: the
 * column of words, the connection's line, the empty head at the top of the
 * reader's thread, the thread itself, the mark each state puts on it, and the
 * pages' board.
 *
 * A measure read from the mockup's stylesheet or script names its selector.
 * Every place in the gutter is from the gutter's left edge and top, as the
 * script places them; every mark is centred on `PAGE.lineX`, as the script
 * centres it. The gutter is `PAGE.gutter` wide, and the column's right margin
 * is `PAGE.sheetSide`; neither is written again here. The space under the
 * column's last words and the board's layout are the app's own, and say so.
 *
 * It holds numbers only, never a colour: colours come through the theme.
 */

import { PAGE, STROKE } from "../tokens";
import { KNOT_PLACE } from "./drawn";

/**
 * The column of words beside the thread (`.e-empty`): how far down the page
 * the state's words begin, its padding on the left by the gutter, and the gap
 * between the headline, the sentence under it and the connection's line.
 * `bottom` is the space under the last words when the words are longer than
 * the page and it scrolls, the app's own: the stylesheet gives the column no
 * bottom padding, and never draws it scrolled.
 */
export const BEFORE_ROOM_COLUMN = {
  top: 168,
  left: 8,
  gap: 16,
  bottom: 16,
} as const;

/** The connection's line (`.e-empty-conn`): the gap between its state square and its words. */
export const CONNECTION_LINE = { gap: 8 } as const;

/** A ghost brick's side across, its side down, and its outline (`.e-ghost-brick`). */
const GHOST_BRICK = { width: 5, height: 4, outline: STROKE.hair } as const;

/** The ghost bricks' first place and their pitch across and down, three to a row, six in all (the script's `emptyHead`). */
const GHOST_BRICK_PLACES = {
  firstLeft: PAGE.lineX - 8.5,
  firstTop: 8,
  pitch: 6,
  perRow: 3,
  count: 6,
} as const;

/** Each ghost brick's place, from the empty head's top left: three to a row, left to right, then the row under. */
const GHOST_BRICK_LEFT_TOPS: readonly {
  readonly left: number;
  readonly top: number;
}[] = Array.from({ length: GHOST_BRICK_PLACES.count }, (_, i) => ({
  left:
    GHOST_BRICK_PLACES.firstLeft +
    (i % GHOST_BRICK_PLACES.perRow) * GHOST_BRICK_PLACES.pitch,
  top:
    GHOST_BRICK_PLACES.firstTop +
    Math.floor(i / GHOST_BRICK_PLACES.perRow) * GHOST_BRICK_PLACES.pitch,
}));

/**
 * The empty head at the top of the reader's thread, where a room's age and
 * its pile would stand (`.e-empty-head-fig`, the script's `emptyHead`): its
 * box, from the gutter's top, `PAGE.gutter` wide; inside it, the grey cap
 * where the age would hang (the script's `hbar(LINE_X - 9, 0, 18, 3)`), and
 * each ghost brick's place, from the box's top left.
 */
export const EMPTY_HEAD = {
  top: 12,
  height: 22,
  cap: { left: PAGE.lineX - 9, top: 0, width: 18, height: 3 },
  brick: GHOST_BRICK,
  bricks: GHOST_BRICK_LEFT_TOPS,
} as const;

/** The reader's dotted thread (`.e-vline-dotted`, the script's `vline` at 24): its top in the gutter. It runs to the gutter's foot. */
export const THREAD = { top: 24 } as const;

/** The seek square's side (`.e-seek`). */
const SEEK_SIDE = 20;

/** The break's width and height (`.e-gutter-gap`, the script's height of 24). */
const BREAK_SIDE = 24;

/** The bar across's width (the script's `hbar(LINE_X - 11, G + 8, 22, 4)`). */
const BAR_WIDTH = 22;

/**
 * The mark each page with no room puts on the thread, each from the top of
 * the column's words, so from `BEFORE_ROOM_COLUMN.top` (the script's `G`,
 * `EMPTY_TOP + 6`, and the offsets it adds), and its left edge in the gutter.
 *
 * - `seek`, looking: an open square where a room would begin (`.e-seek`), its
 *   outline `STROKE.line`.
 * - `break`, no position: the thread broken, a paper box with an ink edge
 *   `STROKE.line` above and below (`.e-gutter-gap`).
 * - `bar`, refused: an ink bar across the thread (`.e-hbar-ink`).
 * - `knot`, nobody near: the hollow knot, the thread running on past it
 *   (`.e-knot-empty`), which `Knot` draws at its own size.
 */
export const STATE_MARK = {
  seek: { left: PAGE.lineX - SEEK_SIDE / 2, top: 6, side: SEEK_SIDE },
  break: {
    left: PAGE.lineX - BREAK_SIDE / 2,
    top: 6,
    width: BREAK_SIDE,
    height: BREAK_SIDE,
  },
  bar: {
    left: PAGE.lineX - BAR_WIDTH / 2,
    top: 14,
    width: BAR_WIDTH,
    height: 4,
  },
  knot: { left: KNOT_PLACE.hollowLeft, top: 8 },
} as const;

/**
 * The pages' board, the app's own: the height of the box each page is drawn
 * in, enough for the longest headline at a text scale of 1 beside its
 * connection's line; the height of the box on the smallest phone, the board's
 * own number, near what the page has between the insets and the composer in
 * the smallest frame; the gap between a label and its page.
 */
export const BEFORE_ROOM_BOARD = {
  pageHeight: 460,
  smallPageHeight: 520,
  labelGap: 4,
} as const;
