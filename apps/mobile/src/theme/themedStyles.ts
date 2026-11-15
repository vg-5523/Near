/**
 * Style sheets made from the theme: `themedStyles(make)` gives a hook that
 * returns `StyleSheet.create(make(theme))` for the theme in force.
 *
 * A sheet is made once per theme object and kept while that object lives, so
 * a part that reads its styles on every render makes no new style objects
 * until the theme changes.
 */

import {
  StyleSheet,
  type ImageStyle,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import type { Theme } from "./theme";
import { useTheme } from "./ThemeProvider";

/** A set of named styles, as `StyleSheet.create` takes it. */
export type NamedStyles = Readonly<
  Record<string, ViewStyle | TextStyle | ImageStyle>
>;

/** A hook that gives the styles `make` makes from the theme in force. */
export function themedStyles<S extends NamedStyles>(
  make: (theme: Theme) => S,
): () => Readonly<S> {
  const made = new WeakMap<Theme, Readonly<S>>();
  return function useThemedStyles(): Readonly<S> {
    const theme = useTheme();
    const known = made.get(theme);
    if (known !== undefined) {
      return known;
    }
    const styles = StyleSheet.create(make(theme));
    made.set(theme, styles);
    return styles;
  };
}
