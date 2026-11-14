/**
 * The app's text: every word on screen goes through it, in one of a few
 * variants, so text looks the same everywhere.
 */

import type { ReactNode } from "react";
import { StyleSheet, Text } from "react-native";
import { colors, fontSize, fontWeight } from "../theme/tokens";

/** The kinds of text the app shows. */
export type TextVariant = "title" | "body" | "caption" | "warning" | "danger";

/** Props of `AppText`. */
export interface AppTextProps {
  readonly variant?: TextVariant;
  readonly children: ReactNode;
  /** Whether the text may be selected and copied, as an id or address may. */
  readonly isSelectable?: boolean;
  readonly testID?: string;
}

/** Text in one of the app's variants. Long text wraps; it is never cut off. */
export function AppText({
  variant = "body",
  children,
  isSelectable = false,
  testID,
}: AppTextProps) {
  return (
    <Text style={styles[variant]} selectable={isSelectable} testID={testID}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: fontSize.title,
    fontWeight: fontWeight.strong,
    color: colors.text,
  },
  body: { fontSize: fontSize.body, color: colors.text },
  caption: { fontSize: fontSize.caption, color: colors.textMuted },
  warning: { fontSize: fontSize.body, color: colors.warning },
  danger: { fontSize: fontSize.body, color: colors.danger },
});
