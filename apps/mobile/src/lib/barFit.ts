/**
 * Whether the top bar's members key draws its figures, by the room its keys'
 * row has: the figures go when the bar sheds them at a large text scale
 * (`isNameAloneAt`), and when, with them, the name key's words would get less
 * than `NAME_WORDS_LEAST` at the text scale.
 *
 * It works the name key's width out from what never changes with its own
 * answer: the bar's laid-out width, the text scale, the third key's width,
 * and the members key's widest words, its counts at `WIDEST_COUNT`, with its
 * two figures. It never takes the name key's measured width, which dropping
 * the figures would widen, so the answer cannot flip back. Until the bar, the
 * widest counts and a third key standing have been measured, the figures
 * are drawn, as the mockup draws them.
 *
 * Owns: the rule from the keys' row's room to the members' figures.
 * Delegates: the scale at which the bar sheds them to `isNameAloneAt`.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { KEY } from "../theme/parts/drawn";
import {
  KEY_FIGURE,
  KEYS_GAP,
  MEMBER_FIGURES_GAP,
  NAME_WORDS_LEAST,
} from "../theme/parts/topBar";
import { PAGE, STROKE } from "../theme/tokens";
import { isNameAloneAt } from "./barShedding";
import { MEMBERS_KEY_FIGURES } from "./roomPage";

/** What the rule takes, each width as laid out. */
export interface BarFitInput {
  /** The bar's width; `null` until it has been measured. */
  readonly barWidth: number | null;
  /** The text scale in force, the theme's. */
  readonly textScale: number;
  /** The third key in the keys' row, `null` when none stands; its width `null` until measured. */
  readonly thirdKey: { readonly width: number | null } | null;
  /** The width of the members key's counts at `WIDEST_COUNT`; `null` until measured. */
  readonly widestCountsWidth: number | null;
}

/** A key's surface across, but for what it holds: its left and right edges and paddings, and the gap after its first child. */
const KEY_SURFACE_ACROSS =
  STROKE.heavy + KEY.padLeft + KEY.padRight + STROKE.edge + KEY.gap;

/** The members key's figures across, with the gaps between them. */
const MEMBER_FIGURES_ACROSS =
  MEMBERS_KEY_FIGURES * KEY_FIGURE.member +
  (MEMBERS_KEY_FIGURES - 1) * MEMBER_FIGURES_GAP;

/** The width the name key's words get with the members' figures drawn; `null` until every width is measured. */
export function nameWordsWidth(input: BarFitInput): number | null {
  const { barWidth, thirdKey, widestCountsWidth } = input;
  if (
    barWidth === null ||
    widestCountsWidth === null ||
    (thirdKey !== null && thirdKey.width === null)
  ) {
    return null;
  }
  const row = barWidth - PAGE.keysLeft - PAGE.inset;
  const membersKey =
    KEY_SURFACE_ACROSS + MEMBER_FIGURES_ACROSS + widestCountsWidth;
  const third = thirdKey === null ? 0 : (thirdKey.width ?? 0) + KEYS_GAP;
  const nameKey = row - KEYS_GAP - membersKey - third;
  return nameKey - KEY_SURFACE_ACROSS - KEY_FIGURE.reader;
}

/** Whether the members key draws its figures. */
export function showsMemberFigures(input: BarFitInput): boolean {
  if (isNameAloneAt(input.textScale)) {
    return false;
  }
  const words = nameWordsWidth(input);
  return words === null || words >= NAME_WORDS_LEAST * input.textScale;
}
