/**
 * How tall the room page's composer stands, from the text in its field as
 * laid out, and where its field and its writing line end beside Send.
 *
 * A line is as high as the phone draws it: the role's line times the theme's
 * text scale. The platform multiplies a text's size and line by the phone's
 * own scale, so the line a text style is given (`typeStyle`) is short of the
 * drawn one on a phone whose scale is not 1; a browser's scale is always 1,
 * so neither the web build nor the gallery's scale override shows the
 * difference.
 *
 * Owns: the composer's growth with its text, and its room for Send.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { COMPOSER } from "../theme/parts/composer";
import type { Theme } from "../theme/theme";
import { PAGE, TYPE, type TypeRole } from "../theme/tokens";

/**
 * How high one line of `role` is drawn in `theme`: its line times the text
 * scale. A role with a `largest` size, which stops growing there, is refused
 * by its type.
 */
export function drawnLineHeight(
  role: TypeRole & { readonly largest?: undefined },
  theme: Pick<Theme, "fontScale">,
): number {
  return role.line * theme.fontScale;
}

/** The composer's height and its field's place, for the text in the field. */
export interface ComposerHeight {
  /** The composer's height. */
  readonly height: number;
  /** How far it grows past `COMPOSER.height`, which the turn of the line grows by too. */
  readonly grow: number;
  /** The space in the field above its text. */
  readonly padTop: number;
  /** Whether the text is longer than the field shows, so the field scrolls inside itself and its foot is covered. */
  readonly isScrolling: boolean;
}

/**
 * The composer's height for the field's text laid out `textHeight` high at
 * `lineHeight` a line.
 *
 * The text is counted in whole lines, at least one, and shown up to
 * `COMPOSER.draftLinesShown`. The composer grows past `COMPOSER.height` by
 * what those lines take past one line of the draft's role, and by
 * `COMPOSER.wrappedExtra` more once they are more than one; it never stands
 * lower. The field keeps `COMPOSER.fieldPadBottom` under the text, and the
 * space left above it.
 */
export function composerHeight(text: {
  readonly textHeight: number;
  readonly lineHeight: number;
}): ComposerHeight {
  const lines = Math.max(1, Math.round(text.textHeight / text.lineHeight));
  const shown = Math.min(lines, COMPOSER.draftLinesShown);
  const shownHeight = shown * text.lineHeight;
  const grow =
    Math.max(0, shownHeight - TYPE.draft.line) +
    (shown > 1 ? COMPOSER.wrappedExtra : 0);
  const height = COMPOSER.height + grow;
  return {
    height,
    grow,
    padTop: height - COMPOSER.fieldTop - COMPOSER.fieldPadBottom - shownHeight,
    isScrolling: lines > shown,
  };
}

/** Where the field and the writing line end, from the composer's right edge. */
export interface BesideSend {
  readonly fieldRight: number;
  readonly lineRight: number;
}

/**
 * Where the field and the writing line end beside Send laid out `sendWidth`
 * wide: `COMPOSER.fieldToSend` and `COMPOSER.lineToSend` short of its left
 * edge, which stands `PAGE.rowRight` in from the right. So a Send widened by
 * a larger text never covers the draft.
 */
export function besideSend(sendWidth: number): BesideSend {
  const sendLeft = PAGE.rowRight + sendWidth;
  return {
    fieldRight: sendLeft + COMPOSER.fieldToSend,
    lineRight: sendLeft + COMPOSER.lineToSend,
  };
}
