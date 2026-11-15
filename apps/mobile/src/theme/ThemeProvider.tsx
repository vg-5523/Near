/**
 * The theme at run time: `ThemeProvider` makes the theme from the phone's
 * appearance and text scale, how loading the font went, and its overrides, and
 * `useTheme()` gives it to every part beneath.
 *
 * The phone's appearance and text scale are read here and nowhere else, so a
 * part never reads `useColorScheme()` or `useWindowDimensions().fontScale`
 * itself, and the gallery can show any part in either appearance, at any text
 * scale and in the system face by nesting a provider with overrides.
 *
 * It does not load the font: the caller hands in the font's status, so that
 * nothing here imports the font file. A provider given no status takes the one
 * of the provider around it.
 *
 * Owns: the theme in force for its subtree.
 */

import { createContext, use, useMemo, type ReactNode } from "react";
import { useColorScheme, useWindowDimensions } from "react-native";
import {
  makeTheme,
  type Appearance,
  type FontStatus,
  type Theme,
  type ThemeOverrides,
} from "./theme";

interface ThemeContextValue {
  readonly theme: Theme;
  readonly fontStatus: FontStatus;
}

/** The theme with no provider above: light, the system face, the phone's scale of 1. */
const NO_PROVIDER: ThemeContextValue = {
  theme: makeTheme({
    systemAppearance: "light",
    systemFontScale: 1,
    fontStatus: "loading",
    overrides: {},
  }),
  fontStatus: "loading",
};

const ThemeContext = createContext<ThemeContextValue>(NO_PROVIDER);

function appearanceOf(
  scheme: ReturnType<typeof useColorScheme>,
): Appearance | null {
  return scheme === "dark" || scheme === "light" ? scheme : null;
}

/** Props of `ThemeProvider`: the font's status and the theme's three overrides. */
export interface ThemeProviderProps extends ThemeOverrides {
  /** How loading the fact face went; the enclosing provider's when absent. */
  readonly fontStatus?: FontStatus;
  readonly children: ReactNode;
}

/** Gives its subtree the theme made from the phone's settings and these overrides. */
export function ThemeProvider({
  fontStatus,
  appearance,
  fontScale,
  face,
  children,
}: ThemeProviderProps) {
  const outer = use(ThemeContext);
  const scheme = useColorScheme();
  const systemFontScale = useWindowDimensions().fontScale;
  const status = fontStatus ?? outer.fontStatus;
  // Only the appearance in force makes the theme, so a phone that changes
  // its own appearance under an override rebuilds nothing.
  const inForce = appearance ?? appearanceOf(scheme);
  const value = useMemo(
    () => ({
      theme: makeTheme({
        systemAppearance: inForce,
        systemFontScale,
        fontStatus: status,
        overrides: { fontScale, face },
      }),
      fontStatus: status,
    }),
    [inForce, systemFontScale, status, fontScale, face],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/** The theme in force. The same object until something it is made from changes. */
export function useTheme(): Theme {
  return use(ThemeContext).theme;
}

/** How loading the fact face went, as the provider in force was told. */
export function useFontStatus(): FontStatus {
  return use(ThemeContext).fontStatus;
}
