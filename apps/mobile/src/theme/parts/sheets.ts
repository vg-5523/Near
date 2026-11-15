/**
 * The sheets' own measures, in density-independent pixels: a sheet over the
 * page, the members sheet's rows, and the name sheet.
 *
 * A measure read from the mockup's stylesheet names its selector. The mockup
 * draws its page from the top of the screen, its status bar of 40 included,
 * while the layer the sheets stand in starts under the top inset, so a top
 * the stylesheet takes from the screen's top is taken here from under it.
 * The name sheet's line about another name and its filter's row are drawn by
 * no rule of the stylesheet: their measures are the app's own, and say so.
 * The sheet's side margin is `PAGE.sheetSide`, its top edge `STROKE.line`, its
 * turned corner `TURN.sheet`, the head's rule `STROKE.hair`, and the reader's
 * underline `TEXT_LINE`, all in the tokens.
 *
 * It holds numbers only, never a colour.
 */

import type { FigureWidth } from "../tokens";

/** A sheet over the page (`.e-sheet`, `.e-sheet-head`, `.e-sheet-titles`). */
export const SHEET = {
  /**
   * The highest a sheet's top edge stands, from the layer's top: the members
   * sheet's top (`.e-sheet-members`, 150 from the screen's top, less the
   * status bar of 40). A tall sheet stands there; a sheet that fits what it
   * holds grows no higher, the app's own.
   */
  highestTop: 110,
  /** The sheet's one shadow, `.e-sheet`'s `box-shadow: 0 -6px 24px`. */
  shadowOffsetY: -6,
  shadowBlur: 24,
  /** `.e-sheet-head`'s padding above, right of the Close key, and below; its left is `PAGE.sheetSide`. */
  headPadTop: 18,
  headPadRight: 12,
  headPadBottom: 12,
  /** `.e-sheet-head`'s gap between the titles and the Close key. */
  headGap: 12,
  /** `.e-sheet-titles`'s gap between the title and the line under it. */
  titlesGap: 4,
} as const;

/** The members sheet's list and its rows (`.e-list`, `.e-row`). */
export const MEMBER_ROW = {
  /** `.e-list`'s padding above the first row and below the last. */
  listPadY: 4,
  /**
   * Above and below a row's name: `.e-row`'s height of 40 less the name's
   * line of 20, halved, so a row of one line is 40 high and a name that
   * wraps grows its row rather than being cut.
   */
  padY: 10,
  /** `.e-row`'s gap between the figure and the name. */
  gap: 14,
  /**
   * The name's baseline below the top of its line at a text scale of 1: the
   * `memberName` role, 15 on a line of 20, in Overpass, as the browser lays
   * it out in the mockup (read there with a box set on the baseline; Overpass's
   * ascent and descent, 0.883 and 0.383 of its size, rounded to 13 and 6).
   * The reader's underline stands `TEXT_LINE.underlineOffset` below it, as
   * `.e-row-you .e-row-name`'s `text-underline-offset` does: its two rows of
   * ink are 16 and 17 below the name's top in the mockup's pixels.
   */
  nameBaseline: 13,
} as const;

/**
 * How the members list draws its rows, the app's own: the rows drawn first,
 * more than one screenful of the tallest frame holds at a text scale of 1;
 * how many screenfuls of rows stay drawn round the one in view, that one
 * included; and how many rows are drawn at a time while the list catches up
 * with a scroll.
 */
export const MEMBERS_LIST = {
  firstRows: 20,
  screensKept: 5,
  rowsPerBatch: 10,
} as const;

/** A member's figure in the members sheet: `mark(m.cue, 20)` in the mockup's script. */
export const MEMBER_FIGURE: FigureWidth = 20;

/** The name sheet (`.e-name-big`, `.e-name-act`). */
export const NAME_SHEET = {
  /** `.e-name-big`'s padding above and below; its sides are `PAGE.sheetSide`. */
  bigPadTop: 24,
  bigPadBottom: 8,
  /** `.e-name-big`'s gap between the figure and the sentence. */
  bigGap: 20,
  /** `.e-name-act`'s padding above. */
  actPadTop: 16,
  /**
   * The sheet's foot, under whatever stands last, above the page's bottom
   * inset, which the sheet adds: `.e-name-act`'s padding below of 40, less
   * the mockup's inset of 24.
   */
  footPad: 16,
  /** `.e-name-act`'s gap between what stands in its row. */
  actGap: 16,
  /** Above the state line that says where a request for another name stands, under the key. The app's own; the line's own measures are `STATE_LINE`'s. */
  stateAbove: 8,
  /** Above the rule over the filter's row, and between the rule and the row. The app's own. */
  filterAbove: 16,
  filterPadTop: 16,
  /** Above the filter's "could not be saved" sentence. The app's own. */
  savedAbove: 8,
} as const;

/** The reader's figure in the name sheet: `mark(room.readerCue, 64)` in the mockup's script. */
export const NAME_FIGURE: FigureWidth = 64;
