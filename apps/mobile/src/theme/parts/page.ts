/**
 * The room page's own measures, in density-independent pixels: the page's
 * greatest width, the press area at its top-left corner that opens the debug
 * screen, and the boxes the page's parts are drawn as until each part is
 * built.
 *
 * A measure read from the mockup's stylesheet names its selector. The
 * greatest width and the corner are drawn by no rule of the stylesheet: they
 * are the app's own, and say so. The corner's width is `PAGE.keysLeft`, where
 * the top bar's keys begin, so it never reaches them.
 *
 * It holds numbers only, never a colour.
 */

import { PRESS_MIN } from "../tokens";

/** The page's greatest width: on a wider screen, such as a computer's browser, the page stands in a column this wide. The app's own. */
export const PAGE_GREATEST_WIDTH = 640;

/** The press area at the page's top-left corner that opens the debug screen on a long press: as high as the smallest press. The app's own. */
export const DEBUG_CORNER = { height: PRESS_MIN } as const;

/**
 * The boxes a part is drawn as before it is built, each the part's size in
 * the mockup at a text scale of 1, or the app's own where the mockup has no
 * fixed size.
 */
export const PLACEHOLDER = {
  /** The space round a box's label, and the width of its outline. The app's own. */
  pad: 4,
  outline: 1,
  /** The standing strip with one line of text: `.e-strip-band`'s padding of 6 and 8, `.e-strip`'s border of 1.5 and padding of 8 above and below, and its text's line of 18. */
  stripHeight: 51,
  /** The composer: `.e-composer-inner`. */
  composerHeight: 56,
  /** The members sheet's top edge, from the page's: `.e-sheet-members`. */
  membersSheetTop: 150,
  /**
   * The name sheet: `.e-sheet`'s top border of 2; `.e-sheet-head`'s padding
   * of 18 and 12, the title's line of 26, the gap of 4 and the sub's line of
   * 18, and its rule of 1; `.e-name-big`'s padding of 24 and 8 round the
   * figure of 64; `.e-name-act`'s padding of 16 and 40 round a press of 48.
   * The filter's row, which the mockup does not draw, is not counted.
   */
  nameSheetHeight: 281,
  /** A sheet round the polls panel: the app's own, since the panel's body is its own height. */
  sheetMinHeight: 200,
  /** The polls key: a key's height, and a width of the app's own. */
  pollsKeyWidth: 72,
} as const;
