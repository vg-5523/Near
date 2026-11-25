/**
 * The measures of reading older lines, in density-independent pixels: the
 * key over the conversation's foot that says how many messages arrived below
 * and goes to the newest, and the gallery's board for it.
 *
 * The key's are read from the mockup's stylesheet (`.e-below`,
 * `.e-below-arrow`). Its height is `PRESS_MIN` and its turned corner
 * `TURN.block`, as the stylesheet's 48 and 14 are; the gap of 8 before it is
 * the stack's (`PAGE.inset`, `.e-overlay .e-below`). None of those is written
 * again here. The board's measures are the app's own.
 *
 * It holds numbers only, never a colour.
 */

/**
 * The key to the newest (`.e-below`): the space at each side of what it
 * holds, and the gap between its words and the arrow; the arrow, pointing
 * down, half as wide as it is across and as high as it is
 * (`.e-below-arrow`'s borders of 6 at each side and 7 above).
 */
export const NEW_MESSAGES_KEY = {
  padX: 16,
  gap: 10,
  arrowHalfWidth: 6,
  arrowHeight: 7,
} as const;

/**
 * The board's played scene, the app's own: how often a line arrives, in
 * milliseconds, as the plan's played scenes have it; how long the reader's
 * own line waits for its delivery, long enough that a line of another's can
 * arrive before it.
 */
export const PLAYED_SCENE = {
  lineEveryMs: 1_000,
  ownDeliveryAfterMs: 1_500,
} as const;
