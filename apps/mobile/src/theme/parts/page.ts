/**
 * The room page's own measures, in density-independent pixels: the page's
 * greatest width, the press area at its top-left corner that opens the debug
 * screen, and the boxes the page's parts are drawn as until each part is
 * built.
 *
 * A measure read from the mockup's stylesheet names its selector. The
 * greatest width and the corner are drawn by no rule of the stylesheet: they
 * are the app's own, and say so. The corner's width is `PAGE.keysLeft`, where
 * the top bar's keys begin, so it never reaches them. The mockup's page
 * starts at the top of the screen, its status bar of 40 included, where the
 * app's page and the layer over it start below the top inset: a measure the
 * stylesheet takes from the top of the screen is taken here from under it.
 *
 * It holds numbers only, never a colour.
 */

import { PRESS_MIN, maxContentWidth } from "../tokens";

/** The page's greatest width: on a wider screen, such as a computer's browser, the page stands in a column this wide, as the plain screens do. The app's own. */
export const PAGE_GREATEST_WIDTH = maxContentWidth;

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
  /** The polls key: a key's height, and a width of the app's own. */
  pollsKeyWidth: 72,
} as const;

/** The polls panel's body in its sheet: above its first line, under the sheet's head; its sides are `PAGE.sheetSide`, as the name sheet's are. The app's own. */
export const POLLS_BODY = { padTop: 16 } as const;
