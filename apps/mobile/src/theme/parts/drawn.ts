/**
 * The drawn parts' own measures, in density-independent pixels: the key's
 * surface, the state square, the knots, the broken lines, and the parts
 * board's layout.
 *
 * A measure read from the mockup's stylesheet names its selector. A figure,
 * the age gauge and a silence take every length from `tokens.ts` through the
 * drawing rules, so they have none here. The broken lines' lengths are the
 * browser's own drawing of the stylesheet's `dashed` and `dotted` borders,
 * which no rule writes down; the board's layout is the app's own. Each says so.
 *
 * It holds numbers only, never a colour: colours come through the theme.
 */

/**
 * The raised key's surface (`.e-ctl`): the padding on its left, by the heavy
 * edge, and on its right, and the gap between what it holds. Its height is
 * `PRESS_MIN`, its outline `STROKE.edge` with the left and bottom edges at
 * `STROKE.heavy`, and its turned corner `TURN.key`.
 */
export const KEY = { padLeft: 8, padRight: 10, gap: 8 } as const;

/**
 * A message's state square (`.e-sg`, `.e-sg-half`, `.e-sg-slash`): its side,
 * with its outline of `STROKE.edge` inside it; how far below the top of a
 * status row it stands (its own margin there, which the strip sets to 0); the
 * half's width; and the slash, a bar `STROKE.edge` thick laid from `slashLeft`
 * and `slashTop` inside the outline, `slashLength` long, turned by
 * `slashTurnDeg` degrees about its middle, and cut at the outline.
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

/**
 * Where the knots stand in a row's gutter, and the hollow knot's side
 * (`.e-knot` left 16; `.e-knot-empty` left 14, 12 by 12, with an outline of
 * `STROKE.line`). Both are centred on `PAGE.lineX`. The reader's knot's side
 * is `KNOT.size`.
 */
export const KNOT_PLACE = { readerLeft: 16, hollowLeft: 14 } as const;

/** The hollow knot of the page where nobody is near (`.e-knot-empty`): its side, with its outline inside it. */
export const HOLLOW_KNOT = { side: 12 } as const;

/**
 * A broken line `STROKE.line` thick: a dash and the gap after it, a dot and
 * the gap after it, and how far apart the small squares stand that draw a
 * broken line round a turned corner.
 *
 * The stylesheet draws its dashed and dotted lines with the browser's own
 * borders (`.e-vline-dashed`, `.e-vline-dotted`, `.e-vline-old-dashed`,
 * `.e-turn-dashed`, `.e-baseline-dashed`, `.e-baseline-dotted`) and writes no
 * lengths. These are what Chromium draws for those borders at 2 wide, read from
 * its pixels: a dash 6 long, a dot 2, each gap stretched or shrunk so that the
 * line begins and ends on a dash, and a gap as near 4 (a dot's, 2) as that
 * allows. `arcStep` is the app's own.
 *
 * Stands in for a token: the off press, Send off and a quiet strip draw dashed
 * outlines too, so these belong in `tokens.ts` once a second part draws dashes
 * as pieces.
 */
export const BROKEN_LINE = {
  dash: 6,
  dashGap: 4,
  dot: 2,
  dotGap: 2,
  arcStep: 1,
} as const;

/**
 * The parts board's layout, the app's own: the gap between a section's rows
 * and between the samples in a row; the padding of an ink ground; the figures
 * to a row in the table of every figure, and the width of the number before
 * each row; the box an age gauge is drawn in, the bar's 68 under the inset at
 * a text scale of 1 (the script's `BAR`) and 40 of the line below it; a sample
 * line's length upright and across, and the box a line that fills is drawn
 * in; the composer's turn as the script draws it, 26 wide and 46 high
 * (`.e-turn`); a gutter sample's height, and how far down its knot stands; and
 * the widths a key is shown at.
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
  turnWidth: 26,
  turnHeight: 46,
  gutterSampleHeight: 40,
  knotTop: 12,
  keyWide: 280,
  keyNarrow: 160,
} as const;
