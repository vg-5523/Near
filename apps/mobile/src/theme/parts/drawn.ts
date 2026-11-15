/**
 * The drawn parts' own measures, in density-independent pixels: the key's
 * surface, the state line and its square, the knots, the composer's turn,
 * and the parts board's layout.
 *
 * A measure read from the mockup's stylesheet or script names its selector. A
 * figure, the age gauge, a silence and a broken line take every length from
 * `tokens.ts` through the drawing rules, so they have none here; the board's
 * layout is the app's own, and says so.
 *
 * It holds numbers only, never a colour: colours come through the theme.
 */

import { KNOT, PAGE } from "../tokens";

/**
 * The raised key's surface (`.e-ctl`): the padding on its left, by the heavy
 * edge, and on its right, and the gap between what it holds. Its height is
 * `PRESS_MIN`, its outline `STROKE.edge` with the left and bottom edges at
 * `STROKE.heavy`, and its turned corner `TURN.key`.
 */
export const KEY = { padLeft: 8, padRight: 10, gap: 8 } as const;

/**
 * A state line, a state square with its sentence beside it (`.e-status`): its
 * space above and below, and the gap between the square and the words.
 */
export const STATE_LINE = { padTop: 3, padBottom: 2, gap: 8 } as const;

/**
 * A message's state square (`.e-sg`, `.e-sg-half`, `.e-sg-slash`): its side,
 * with its outline of `STROKE.edge` inside it; its own margin above it in a
 * status row, which the strip sets to 0 (`.e-strip .e-sg`); the half's width;
 * and the slash, a bar `STROKE.edge` thick laid from `slashLeft` and
 * `slashTop` inside the outline, `slashLength` long, turned by `slashTurnDeg`
 * degrees about its middle, and cut at the outline.
 */
export const STATE_SQUARE = {
  side: 11,
  topInRow: 3,
  halfWidth: 4,
  slashLeft: -3,
  slashTop: 3,
  slashLength: 16,
  slashTurnDeg: -45,
} as const;

/** The hollow knot of the page where nobody is near (`.e-knot-empty`): its side, with its outline of `STROKE.line` inside it. */
export const HOLLOW_KNOT = { side: 12 } as const;

/**
 * Where each knot's left edge stands in a row's gutter: centred on
 * `PAGE.lineX`, so 16 for the reader's knot of `KNOT.size` (`.e-knot`) and 14
 * for the hollow knot (`.e-knot-empty`).
 */
export const KNOT_PLACE = {
  readerLeft: PAGE.lineX - KNOT.size / 2,
  hollowLeft: PAGE.lineX - HOLLOW_KNOT.side / 2,
} as const;

/**
 * The composer's turn of the room's line, at one line of draft: its box, 26
 * wide and 46 high, which grows with a longer draft (the script's `.e-turn`;
 * its corner is `TURN.block`). The composer's part reads it from here, so it
 * is written once.
 */
export const COMPOSER_TURN = { width: 26, height: 46 } as const;

/**
 * The parts board's layout, the app's own: the gap between a section's rows
 * and between the samples in a row; the padding of an ink ground; the figures
 * to a row in the table of every figure, and the width of the number before
 * each row; the box an age gauge is drawn in, the bar's 68 under the inset at
 * a text scale of 1 (the script's `BAR`) and 40 of the line below it; a sample
 * line's length upright and across, and the box a line that fills is drawn
 * in; a gutter sample's height, and how far down its knot stands; and the
 * widths a key is shown at.
 */
export const PARTS_BOARD = {
  rowGap: 8,
  sampleGap: 12,
  inkPad: 8,
  figuresPerRow: 10,
  rowNumberWidth: 40,
  gaugeSampleHeight: 108,
  lineUpright: 62,
  lineAcross: 120,
  fillBox: 90,
  gutterSampleHeight: 40,
  knotTop: 12,
  keyWide: 280,
  keyNarrow: 160,
} as const;
