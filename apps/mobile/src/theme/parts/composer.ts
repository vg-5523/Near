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

/**
 * The composer: its height at one line of draft; the line the reader writes
 * on, `lineBottom` above the composer's foot (the script's `.e-baseline`,
 * `bottom: 10`); the field, `fieldTop` below the composer's top and from
 * `fieldLeft`, with its text `fieldPadLeft` in from its left and
 * `fieldPadBottom` above its foot (`.e-field`); Send, at least `sendWidth`
 * wide and `sendBottom` above the composer's foot (`.e-send`), with
 * `sendPadX` on each side of its word, the app's own, which a word of 35 at a
 * text scale of 1 fits inside the 56. The field ends `fieldToSend` short of
 * Send's left edge and the line `lineToSend` short of it, so both follow Send
 * when a larger text widens it: `.e-field`'s `right: 76` and the script's
 * `right: 72` for the line, each less `.e-send`'s `right: 12` and its 56.
 *
 * A text longer than a line grows the field upward a line at a time, with
 * `wrappedExtra` more above it once it wraps, up to `draftLinesShown` lines,
 * after which the field scrolls inside itself (the script's `composer`). The
 * turn of the line (`COMPOSER_TURN` in `drawn.ts`) is `height` less
 * `lineBottom` high at one line, which `src/lib/composerHeight.test.ts`
 * holds.
 */
export const COMPOSER = {
  height: 56,
  lineBottom: 10,
  fieldTop: 6,
  fieldLeft: 44,
  fieldPadLeft: 6,
  fieldPadBottom: 15,
  fieldToSend: 8,
  lineToSend: 4,
  sendWidth: 56,
  sendPadX: 10,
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
