/**
 * A change of room's own measures, in density-independent pixels: the quiet
 * rows at the conversation's foot (who arrived and who left, the reader moved
 * here, the reader joined here), the card that tells a change, the page of a
 * room that ended, and the change's gallery board.
 *
 * A measure read from the mockup's stylesheet or script names its selector.
 * Every place in a gutter is from the gutter's left edge and top, as the
 * script places it. The columns every row shares, the gutter, the figure
 * column and the text's right margin, are `PAGE`'s; the space above and below
 * a row of the room's life and its gutter's least height are the marker
 * line's (`MARKER_ROW`, the same `.e-life`); the column of words on a page
 * with no room is `BEFORE_ROOM_COLUMN`'s. The board's layout is the app's
 * own, and says so.
 *
 * It holds numbers only, never a colour: colours come through the theme.
 */

import { BEFORE_ROOM_COLUMN } from "./beforeRoom";
import { PAGE, STROKE } from "../tokens";

/**
 * A row of who arrived or who left (`.e-change`): its least height, as high
 * as its gutter (`.e-change .e-gutter`); the gaps in its body across and
 * down (`.e-change-body`); and the gap between its figures
 * (`.e-change-marks`).
 */
export const QUIET_ROW = {
  minHeight: 26,
  bodyGapX: 8,
  bodyGapY: 4,
  figuresGap: 4,
} as const;

/**
 * The faint tick across the line beside who arrived and who left (the
 * script's `changeRow`): `top` down the gutter, a hair high; who arrived, from
 * the line's centre out to the right; who left, a short tick ending at the
 * line's centre, on its left.
 */
export const PEOPLE_TICK = {
  top: 12,
  height: STROKE.hair,
  arrived: { left: PAGE.lineX, width: 12 },
  left: { left: PAGE.lineX - 4, width: 4 },
} as const;

/** The reader's names in a row of the room's life (`.e-life-names`): the gap between the old name and the new, and the row's least height. */
export const LIFE_NAMES = { gap: 10, minHeight: 24 } as const;

/**
 * The row where the reader joined (the script's `lifeRow`, "joined"): the
 * reader's ink thread, from the line's centre out to the figure column, and
 * how far down the gutter the reader's knot stands, on the line.
 */
export const JOINED_ROW = {
  thread: { left: PAGE.lineX, top: 15, width: 20, height: STROKE.line },
  knotTop: 12,
} as const;

/** The former line's left edge in a moved row, to the right of the room's line (the script's `lifeRow`, "moved"). */
const FORMER_LINE_LEFT = 32;

/** Where the dashed hop across begins: right of the reader's knot (the script's `LINE_X + 4`). */
const HOP_ACROSS_LEFT = PAGE.lineX + 4;

/**
 * The row where the reader was carried in from another room (the script's
 * `lifeRow`, "moved", and `.e-life-moved .e-gutter`): the gutter's least
 * height; the room before's line, faint, from the top to its cap; the cap;
 * the reader's dashed hop down from under the cap and across to the knot, in
 * ink; and how far down the gutter the knot stands, on the line.
 */
export const MOVED_ROW = {
  gutterMinHeight: 36,
  formerLine: {
    left: FORMER_LINE_LEFT,
    top: 0,
    width: STROKE.line,
    height: 10,
  },
  formerCap: { left: 27, top: 10, width: 12, height: 3 },
  hopDown: { left: FORMER_LINE_LEFT, top: 16, length: 10 },
  hopAcross: {
    left: HOP_ACROSS_LEFT,
    top: 26,
    length: FORMER_LINE_LEFT + STROKE.line - HOP_ACROSS_LEFT,
  },
  knotTop: 22,
} as const;

/**
 * The card that tells a change (`.e-card`, `.e-card-body`, `.e-card-who`,
 * `.e-card-name .e-card-text`, `.e-card .e-close`): its padding on the top,
 * right and bottom, none on the left, where the room's line runs through it;
 * its least height; the body's start from the card's inner left edge, its
 * space before Close and the gap between its lines; the body's extra space at
 * its top in the card with the reader's figure and in the alone card; that
 * figure's place from the card's inner top left, and how far its sentence
 * starts after the body's start; and how far Close is raised.
 *
 * `lineLeft` is the room's line inside the card, where the line runs on
 * through it: the card stands `PAGE.inset` in from the page with a
 * `STROKE.edge` outline, so the line's centre, at `PAGE.lineX` on the page,
 * is that much less inside it (the script's `CX`).
 */
export const CHANGE_CARD = {
  padTop: 10,
  padRight: 6,
  padBottom: 10,
  minHeight: 70,
  bodyLeft: 32,
  bodyRight: 12,
  bodyGap: 6,
  quietBodyTop: 2,
  whoLeft: 32,
  whoTop: 11,
  whoTextLeft: 26,
  closeTop: -4,
  lineLeft: PAGE.lineX - PAGE.inset - STROKE.edge - STROKE.line / 2,
} as const;

/** An old thing struck beside the new one in a card (`.e-swap`, `.e-swap-old`, `.e-swap-new`): the gap between the two, and between a figure and its name. */
export const SWAP = { gap: 12, partGap: 6 } as const;

/**
 * The page of a room that ended (the script's `noRoomMain`, `.e-stub`,
 * `.e-stub-who`): the ended room's line from the page's top down to its cap,
 * which stands a little above the column's first words; the cap, across the
 * line; where the reader's dotted thread begins again under it; and the gap
 * between the reader's old figure and old name.
 */
export const ROOM_STUB = {
  lineBottom: BEFORE_ROOM_COLUMN.top - 6,
  cap: {
    left: PAGE.lineX - 10,
    top: BEFORE_ROOM_COLUMN.top - 6,
    width: 20,
    height: 4,
  },
  threadTop: BEFORE_ROOM_COLUMN.top + 8,
  whoGap: 8,
} as const;

/**
 * The change's board, the app's own: the gap between a sample's label and
 * the sample, the height of a sample that shows the conversation's foot, and
 * of one that shows the page of a room that ended.
 */
export const CHANGE_BOARD = {
  labelGap: 4,
  footHeight: 300,
  pageHeight: 460,
} as const;
