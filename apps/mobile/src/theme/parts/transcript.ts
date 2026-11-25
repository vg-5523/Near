/**
 * The conversation's own measures, in density-independent pixels: a message's
 * row, a silence's and a not-heard stretch's, the marker line's, the sentence
 * of a conversation with no message, the space under the last row, how the
 * list draws its rows, and the conversation's gallery board.
 *
 * A measure read from the mockup's stylesheet or script names its selector.
 * The columns every row shares, the gutter, the figure column and the text's
 * right margin, are `PAGE`'s; a silence's ticks and height are `SILENCE`'s
 * through `silenceRects`; the knot's left edge is `KNOT_PLACE`'s; the
 * underline under the reader's own name is `TEXT_LINE`'s. The not-heard
 * stretch, the list's numbers and the board are the app's own, and say so.
 *
 * It holds numbers only, never a colour.
 */

import { SILENCE } from "../tokens";
import { GALLERY_FRAMES } from "./gallery";

/**
 * A message's row (`.e-msg`): the space above a row that heads a run
 * (`.e-msg-head`); a dense row's space above and below (`.e-msg-dense`, which
 * the stylesheet sets after the head's, so a dense row that heads a run has
 * the dense space); how far down its gutter the reader's knot stands, and in a
 * dense row (the script's `messageRow`); the gap between the name and the time
 * (`.e-head`); the space above and below the text (`.e-text`, none in a dense
 * row, `.e-text-dense`); and the lines a refused text is cut at
 * (`.e-text-clamp`); and the space above and below the Try again key under a
 * failed line of the reader's own (`.e-retry`). The state line under the
 * reader's own line not yet delivered takes its measures from `STATE_LINE` in
 * `drawn.ts`.
 *
 * `nameBaseline` is how far down the sender's line of 19 its baseline lies in
 * the fact face at a text scale of 1, read off the mockup's drawing in a
 * browser; it grows with the text scale. The underline under the reader's own
 * name begins `TEXT_LINE.underlineOffset` below it (`.e-msg-own .e-sender`).
 */
export const MESSAGE_ROW = {
  headTop: 10,
  denseTop: 2,
  denseBottom: 1,
  knotTop: 7,
  knotTopDense: 5,
  headGap: 10,
  textPad: 1,
  refusedLines: 3,
  nameBaseline: 13,
  tryAgainTop: 2,
  tryAgainBottom: 4,
} as const;

/** The paper laid over the room's line in a silence or a not-heard stretch, before its own line is drawn (`.e-silence .e-gutter-cover`). */
export const QUIET_COVER = { left: 14, width: 12 } as const;

/**
 * The not-heard stretch: the app's own, in no stylesheet rule. It is as high
 * as a silence of one tick, the shortest silence, since it claims no length.
 */
export const NOT_HEARD_ROW = {
  height: SILENCE.baseHeight + SILENCE.tickPitch,
} as const;

/**
 * The marker line of a merge, a quiet row of the room's life (`.e-life`):
 * the space above and below it, and the least height of its gutter
 * (`.e-life .e-gutter`), which its sentence is centred against.
 */
export const MARKER_ROW = {
  padTop: 6,
  padBottom: 4,
  gutterMinHeight: 30,
} as const;

/**
 * The sentence of a conversation with no message yet (`.e-none`): the space
 * above and below it, the width it starts at, in place of the gutter and the
 * figure column (`.e-none .e-gutter`), and the widest its words run
 * (`.e-none-text`).
 */
export const EMPTY_ROW = {
  padTop: 16,
  padBottom: 120,
  textLeft: 72,
  textMaxWidth: 300,
} as const;

/** The space under the conversation's last row and the stack's inset, inside the list (`.e-transcript`'s padding below). */
export const TRANSCRIPT_FOOT = { pad: 6 } as const;

/**
 * How the conversation's list draws its rows, the app's own: the rows it
 * draws first, from the oldest, which stay drawn for the list's whole life,
 * so few; how many screenfuls of rows it keeps drawn round the view, well
 * under the library's default; how many rows it adds in one go; how near its
 * end, in layout units, the view counts as at the newest; and, in
 * milliseconds, the longest a conversation longer than its first rows is
 * laid out unseen while the list goes to its end, about twice what 300 rows
 * took in a browser.
 */
export const TRANSCRIPT_LIST = {
  firstRows: 10,
  windowScreens: 5,
  rowsPerBatch: 10,
  atEndWithin: 2,
  revealWithinMs: 1_500,
} as const;

/**
 * The conversation's gallery board, the app's own: the width of a sample, the
 * gallery's widest phone frame, and of a narrow one, its smallest; the
 * heights of a short sample and a tall one; and the heights that hold every
 * kind of message, the reader's failed lines with no connection, the lines
 * carried from the room left, wide and narrow, and every silence, without
 * scrolling.
 */
export const TRANSCRIPT_BOARD = {
  width: GALLERY_FRAMES["412x915"].width,
  narrowWidth: GALLERY_FRAMES["320x640"].width,
  shortHeight: 220,
  tallHeight: 520,
  everyKindHeight: 840,
  failedOfflineHeight: 270,
  carriedHeight: 500,
  carriedNarrowHeight: 540,
  everySilenceHeight: 1060,
} as const;
