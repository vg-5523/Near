/**
 * The shared components' own measures, in density-independent pixels: the two
 * kinds of press, the text field, the screen frames and the override bar.
 *
 * A measure read from the mockup's stylesheet names its selector. The field,
 * the frames and the override bar are drawn by no rule of the stylesheet: their
 * measures are the app's own, and say so.
 *
 * It holds numbers only, never a colour: colours come through the theme.
 */

/** The primary press, a solid block with the one turned corner (`.e-btn1`): its padding on each side. */
export const PRIMARY_PRESS = { padX: 20 } as const;

/** The secondary press, the L-turn with a word (`.e-btn2`): its padding on the left, by the turn, and on the right. */
export const SECONDARY_PRESS = { padLeft: 12, padRight: 14 } as const;

/**
 * The text field, a writing line under the text: the gap between its label
 * and the field, and the space above and below the text inside the field, the
 * line under it. The app's own: the stylesheet draws only the composer's field.
 */
export const FIELD = { labelGap: 4, padBottom: 8, padTop: 8 } as const;

/**
 * The screen frames: the padding round a screen's column and the gap between
 * its rows. The app's own: the stylesheet draws no plain screen.
 */
export const FRAME = { pad: 16, gap: 12 } as const;

/** The override bar: its padding across and down. The app's own. */
export const OVERRIDE_BAR = { padX: 16, padY: 8 } as const;
