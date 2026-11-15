/**
 * What the room page's top bar drops at a larger text size, and its rows'
 * heights, by the text scale the theme carries and whether the room has a
 * name.
 *
 * From `NAME_ALONE_FROM` the name key shows the name alone, its sentence
 * kept as its spoken label, and the members key drops its figures; above
 * `AGE_ROW_ABOVE` the age takes a row of its own under the room's name, and
 * with no name it stays on the name row and the bar has no age's row. Above a
 * scale of 1 every row grows with the text: the name row and the age's row
 * by the scale, a key by two of its lines by the scale plus its padding,
 * never under `BAR.keyMin`. At a scale of 1 or less the bar keeps its
 * height at 1. The bar has no row for the room's reach.
 *
 * Owns: the rule from a text scale and the room's name to the bar's shedding
 * and heights.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { BAR } from "../theme/tokens";

/** The scale from which the name key shows the name alone and the members key drops its figures. */
const NAME_ALONE_FROM = 1.3;

/** The scale above which the age has a row of its own. */
const AGE_ROW_ABOVE = 1.5;

/** How many lines of text a key is tall. */
const KEY_LINES = 2;

/** What the top bar shows at one text scale, and where its rows stand, from the bar's top under the inset. */
export interface BarShedding {
  /** Whether the name key shows the name alone, without its sentence. */
  readonly isNameAlone: boolean;
  /** Whether the members key draws its figures. */
  readonly showsMemberFigures: boolean;
  readonly nameRowHeight: number;
  /** The age's own row, under the room's name; `null` when the age stands on the name row. */
  readonly ageRowHeight: number | null;
  readonly keysTop: number;
  readonly keysHeight: number;
  /** The bar's height under the top inset. */
  readonly height: number;
}

/** Whether the name key shows the name alone, and the members key drops its figures, at the text scale `textScale`. */
export function isNameAloneAt(textScale: number): boolean {
  return textScale >= NAME_ALONE_FROM;
}

/** What the top bar shows, and its rows' heights, at the text scale `textScale`, with a room name standing or not. */
export function barShedding(
  textScale: number,
  hasRoomName: boolean,
): BarShedding {
  const nameRowHeight = Math.ceil(BAR.nameRow * textScale);
  const ageRowHeight =
    hasRoomName && textScale > AGE_ROW_ABOVE
      ? Math.ceil(BAR.ageRow * textScale)
      : null;
  const isGrown = textScale > 1;
  const keysTop = isGrown ? nameRowHeight + (ageRowHeight ?? 0) : BAR.nameRow;
  const keysHeight = isGrown
    ? Math.max(
        BAR.keyMin,
        Math.ceil(BAR.keyLine * textScale * KEY_LINES + BAR.keyPad),
      )
    : BAR.keyMin;
  const isNameAlone = isNameAloneAt(textScale);
  return {
    isNameAlone,
    showsMemberFigures: !isNameAlone,
    nameRowHeight,
    ageRowHeight,
    keysTop,
    keysHeight,
    height: keysTop + keysHeight,
  };
}
