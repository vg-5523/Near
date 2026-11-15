/**
 * The first screen's own measures, in density-independent pixels (`.e-intro`,
 * the script's `introPage`): where its words stand, the knots beside them on
 * the reader's thread, and its foot, which holds the promise and Continue.
 *
 * A measure read from the mockup's stylesheet names its selector. The knots
 * stand at `KNOT_PLACE.readerLeft`, centred on `PAGE.lineX`, and are
 * `KNOT.size` square (`.e-intro-knot`); the thread starts at `THREAD.top` and
 * the empty head at its top places itself; the foot's right margin is
 * `PAGE.sheetSide`; none is written again here.
 *
 * It holds numbers only, never a colour: colours come through the theme.
 */

/**
 * The left edge of every word on the first screen, from the page's left: the
 * headline's margin (`.e-intro-what`), a sentence's beside its knot
 * (`.e-intro-knot`'s 16 + 8 + 24), and Continue's in the foot
 * (`.e-intro-foot`).
 */
const WORDS_LEFT = 48;

/**
 * The words above the foot (`.e-intro-body`, `.e-intro-list`): how far down
 * the headline begins, the margin on the right, the gap under the headline,
 * and the gap between the sentences on the thread.
 */
export const INTRO_BODY = {
  top: 112,
  right: 28,
  gap: 28,
  listGap: 14,
  wordsLeft: WORDS_LEFT,
} as const;

/** A sentence's knot on the thread: its top, from the top of the sentence's first line at a text scale of 1 (`.e-intro-knot`). */
export const INTRO_KNOT = { top: 8 } as const;

/** Continue's height (`.e-continue`). */
const CONTINUE_HEIGHT = 56;

/** The space under Continue (`.e-intro-foot`). */
const FOOT_BOTTOM = 24;

/**
 * The foot (`.e-intro-foot`, `.e-continue`, `.e-intro-turn`): the space under
 * Continue, the gap between the promise and Continue, Continue's height and
 * its words' left edge; and the thread's turn into Continue, whose foot meets
 * Continue's left edge at its middle, so it ends that far above the page's
 * foot (the stylesheet's 52), and which runs from the room's line to the
 * words' left edge.
 */
export const INTRO_FOOT = {
  bottom: FOOT_BOTTOM,
  promiseGap: 18,
  continueHeight: CONTINUE_HEIGHT,
  wordsLeft: WORDS_LEFT,
  turnBottom: FOOT_BOTTOM + CONTINUE_HEIGHT / 2,
} as const;
