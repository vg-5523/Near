/**
 * The composer's, the standing strip's and the stack's own measures, in
 * density-independent pixels, and the layout of their board.
 *
 * A measure read from the mockup's stylesheet or script names its selector.
 * What the page's shared scale already holds is read from `tokens.ts` and not
 * written again: the room's line and its left edge, the turn's radius, the
 * smallest press, Send's right margin (`PAGE.rowRight`), the strip's band on
 * its sides and below it and the stack's padding, gap and places
 * (`PAGE.inset`), the gutter (`PAGE.gutter`). The composer's turn is
 * `COMPOSER_TURN` in `drawn.ts`. The board's layout is the app's own, and
 * says so.
 *
 * It holds numbers only, never a colour: colours come through the theme.
 */

import { TYPE } from "../tokens";

/** The composer's height at one line of draft (`.e-composer-inner`). */
const COMPOSER_HEIGHT = 56;

/** The field's top edge, from the composer's (`.e-field`'s `top`). */
const FIELD_TOP = 6;

/** The space under the draft's last line in the field (`.e-field`'s `padding-bottom`). */
const FIELD_PAD_BOTTOM = 15;

/**
 * The composer: its height at one line of draft; the line the reader writes
 * on, `lineBottom` above the composer's foot and ending `lineRight` from its
 * right edge (the script's `.e-baseline`, `bottom: 10`, `right: 72`); the
 * field, `fieldTop` below the composer's top, from `fieldLeft` to
 * `fieldRight` from the right, with the draft `fieldPadLeft` in from its left
 * and `fieldPadBottom` above its foot (`.e-field`); `fieldPadTop`, what is
 * left above one line of draft, the height less the field's top, its space
 * below and the draft's line; Send, `sendWidth` wide and `sendBottom` above
 * the composer's foot (`.e-send`).
 *
 * A draft longer than a line grows the field upward a line at a time, with
 * `wrappedExtra` more above it once it wraps, up to `draftLinesShown` lines,
 * after which the field scrolls inside itself (the script's `composer`).
 */
export const COMPOSER = {
  height: COMPOSER_HEIGHT,
  lineBottom: 10,
  lineRight: 72,
  fieldTop: FIELD_TOP,
  fieldLeft: 44,
  fieldRight: 76,
  fieldPadLeft: 6,
  fieldPadBottom: FIELD_PAD_BOTTOM,
  fieldPadTop: COMPOSER_HEIGHT - FIELD_TOP - FIELD_PAD_BOTTOM - TYPE.draft.line,
  sendWidth: 56,
  sendBottom: 4,
  wrappedExtra: 6,
  draftLinesShown: 5,
} as const;

/**
 * The standing strip: its band's space above it (`.e-strip-band`'s
 * `padding-top`; its sides and below are `PAGE.inset`); the strip's padding
 * across and down and the gap between its square, its words and its key
 * (`.e-strip`); and, the app's own, the space between its sentence and a
 * second one under it.
 */
export const STRIP = {
  bandTop: 6,
  padX: 10,
  padY: 8,
  gap: 10,
  sentenceGap: 4,
} as const;

/**
 * The composer's board, the app's own: the width a sample is drawn at, the
 * mockup's screen; the gap between samples; the height of a made-up place in
 * the stack, and the made-up card's; and the width of the made-up key to the
 * newest messages.
 */
export const COMPOSER_BOARD = {
  sampleWidth: 412,
  sampleGap: 16,
  placeHeight: 40,
  cardHeight: 64,
  keyWidth: 160,
} as const;
