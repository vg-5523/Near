/**
 * The top bar's own measures, in density-independent pixels: where the room's
 * name row stands, the gaps in it and in the keys' row, the age's place, the
 * widths the two keys' figures are drawn at, and how many lines each form of
 * the name key's words may take.
 *
 * A measure read from the mockup's stylesheet names its selector. The rows'
 * heights and the keys' top are `barShedding`'s, from `BAR` in `tokens.ts`;
 * the keys' row's left edge is `PAGE.keysLeft` and its right margin
 * `PAGE.inset`; the name row's and the age's row's left edge is `PAGE.gutter`
 * and their right margin `PAGE.rowRight`; the key's own surface is
 * `KEY` in `drawn.ts`. None of those is written again here.
 *
 * It holds numbers only, never a colour.
 */

import type { FigureWidth } from "../tokens";

/**
 * The room's name row (`.e-roomline`): its top, 1 under the bar's; the least
 * space between the room's name and the age at the row's two ends; and the
 * one line the room's name takes, cut short at its end (`white-space:
 * nowrap`, `.e-room-name`'s `text-overflow: ellipsis`). The age is never cut
 * and keeps its own width (`.e-age`'s `flex: none`), as the members key's
 * counts do (`.e-counts`), so neither is clamped to a line.
 */
export const NAME_ROW = { top: 1, gap: 16, lines: 1 } as const;

/**
 * The space between the age's box and the foot of the name row. The mockup
 * sets the age on the room's name's baseline (`.e-roomline`'s
 * `align-items: baseline`), which with the fact face puts the foot of the
 * age's line 1 above the row's foot; the bar sets it there by the foot, so it
 * stands in the same place with a name and with none, on every platform.
 */
export const AGE_FOOT_GAP = 1;

/** The gap between the keys in the keys' row (`.e-bar-row`). */
export const KEYS_GAP = 8;

/** The gap between the members key's two figures (`.e-few`). */
export const MEMBER_FIGURES_GAP = 4;

/**
 * The widths the keys' figures are drawn at: the reader's in the name key,
 * and the others' in the members key. The mockup's script asks for 16 and 13
 * (`mark(room.readerCue, 16)`, `mark(m.cue, 13)`) and draws 17 and 14.
 */
export const KEY_FIGURE: {
  readonly reader: FigureWidth;
  readonly member: FigureWidth;
} = { reader: 17, member: 14 };

/**
 * How many lines each form of the name key's words may take: the sentence
 * (`.e-you-are`, `-webkit-line-clamp: 2`), which the broken form also is; the
 * name alone (`.e-name-alone`, 2); and the name alone over the line that says
 * another name is being asked for (`.e-name-alone-one`, 1); and that line
 * itself (`.e-asking`), which the stylesheet does not clamp: the app's own 1,
 * so that it never runs out of the key.
 */
export const NAME_KEY_LINES = {
  sentence: 2,
  nameAlone: 2,
  nameAloneAsking: 1,
  asking: 1,
} as const;

/** How many lines the sentence fills in the name key's one-line form, and the part from the name on in its broken form. */
export const NAME_KEY_FITS_LINES = 1;
