/**
 * The theme in force, as plain values: which appearance, its palette, the two
 * faces, and the text scale, made from what the phone says and the overrides a
 * caller sets.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 * `ThemeProvider` reads the phone and hands the values in; every part reads the
 * result through `useTheme()`.
 *
 * Owns: how the overrides combine with the phone's own settings, and how a type
 * role becomes a text style.
 */

import {
  FACT_FONT_FAMILY,
  PALETTES,
  type Palette,
  type TypeRole,
  type TypeWeight,
} from "./tokens";

/** One of Lineage's two appearances. */
export type Appearance = "light" | "dark";

/** Where loading the fact face stands: until it is `"loaded"`, text is set in the system face. */
export type FontStatus = "loading" | "loaded" | "failed";

/** The theme in force: what every part draws with. */
export interface Theme {
  readonly appearance: Appearance;
  readonly palette: Palette;
  /** The family of the "fact" face, or `undefined` for the system face: before it has loaded, after it failed, and with the face override. */
  readonly fact: string | undefined;
  /** The family of the "read" face, `undefined` for the system face. */
  readonly read: string | undefined;
  /** The text scale in force: the phone's own, or the override when one is set. A part that sheds or grows with text reads this and nothing else. */
  readonly fontScale: number;
  /**
   * What a role's size and line height are multiplied by: 1 with no override,
   * and the override over the phone's own scale with one, since the platform
   * applies the phone's own scale to text itself.
   */
  readonly textFactor: number;
}

/** What a caller may set over the phone's own settings. Each is the phone's when absent. */
export interface ThemeOverrides {
  readonly appearance?: Appearance;
  readonly fontScale?: number;
  /** `"system"` sets the "fact" face in the system face, whatever has loaded. */
  readonly face?: "system";
}

/** What the phone says, and how loading the font went. */
export interface ThemeInput {
  /** The phone's appearance, or `null` when it says none. */
  readonly systemAppearance: Appearance | null;
  /** The phone's own text scale; always 1 in the web build. */
  readonly systemFontScale: number;
  readonly fontStatus: FontStatus;
  readonly overrides: ThemeOverrides;
}

/** The theme for the phone's settings, the font's status and the overrides. */
export function makeTheme({
  systemAppearance,
  systemFontScale,
  fontStatus,
  overrides,
}: ThemeInput): Theme {
  const appearance = overrides.appearance ?? systemAppearance ?? "light";
  const fontScale = overrides.fontScale ?? systemFontScale;
  return {
    appearance,
    palette: PALETTES[appearance],
    fact:
      fontStatus === "loaded" && overrides.face !== "system"
        ? FACT_FONT_FAMILY
        : undefined,
    read: undefined,
    fontScale,
    textFactor:
      overrides.fontScale === undefined ? 1 : fontScale / systemFontScale,
  };
}

/** How a type role sets text: the values a text style takes from it. */
export interface TypeStyle {
  readonly fontFamily: string | undefined;
  readonly fontSize: number;
  readonly lineHeight: number;
  readonly fontWeight: TypeWeight;
  readonly letterSpacing: number | undefined;
}

/**
 * The text style of `role` in `theme`: its face, its size and line height
 * multiplied by the theme's text factor, its weight and its tracking.
 *
 * A role with a `largest` size stops growing there: the size the platform
 * draws, which is the size given here times the phone's own scale, is never
 * above it.
 */
export function typeStyle(role: TypeRole, theme: Theme): TypeStyle {
  const phoneScale = theme.fontScale / theme.textFactor;
  const largest = role.largest;
  const drawnSize = role.size * theme.fontScale;
  const isCapped = largest !== undefined && drawnSize > largest.size;
  const fontSize = isCapped
    ? largest.size / phoneScale
    : role.size * theme.textFactor;
  const lineHeight = isCapped
    ? largest.line / phoneScale
    : role.line * theme.textFactor;
  return {
    fontFamily: role.face === "fact" ? theme.fact : theme.read,
    fontSize,
    lineHeight,
    fontWeight: role.weight,
    letterSpacing:
      role.trackingEm === undefined ? undefined : role.trackingEm * fontSize,
  };
}

/** Overpass, as fractions of its size: how far its line stands above the baseline and hangs below it, and how high its tallest letter is, an accented capital. */
const FACT_LINE = { above: 0.883, below: 0.383, tallest: 0.93 } as const;

/** The space of a text whose line is shorter than its font's own. */
export interface TightLineSpace {
  readonly paddingTop: number;
  readonly marginTop: number;
  readonly marginBottom: number;
}

/**
 * The space that shows the whole of a text in `role` on an iPhone, and sets
 * it where the other platforms do; `null` when its line is no shorter than
 * its font's own.
 *
 * iOS stands a line shorter than the font's own on its lower edge, and cuts
 * what reaches above a text's first line; the other platforms centre it and
 * cut nothing. The margins take back what the padding adds, so the text
 * takes the same room on the page. Both are drawn sizes: unlike a text's size
 * and line height, the phone does not scale them.
 */
export function tightLineSpace(
  role: TypeRole,
  theme: Theme,
): TightLineSpace | null {
  if (role.face !== "fact") {
    return null;
  }
  const { fontSize, lineHeight } = typeStyle(role, theme);
  const phoneScale = theme.fontScale / theme.textFactor;
  const size = fontSize * phoneScale;
  const missing =
    (FACT_LINE.above + FACT_LINE.below) * size - lineHeight * phoneScale;
  if (missing <= 0) {
    return null;
  }
  const accent = (FACT_LINE.tallest - FACT_LINE.above) * size;
  return {
    paddingTop: missing + accent,
    marginTop: -(missing / 2 + accent),
    marginBottom: -missing / 2,
  };
}
