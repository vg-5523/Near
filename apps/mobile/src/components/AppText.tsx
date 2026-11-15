/**
 * The app's text: every word on screen goes through it, set in one of
 * Lineage's type roles and coloured by one of a few variants, so text looks
 * the same everywhere.
 *
 * Each variant has a role it is set in, and `role` sets another. The size and
 * line height are the role's times the theme's text factor, and the face is
 * the theme's, so text follows the theme's overrides. The warning and danger
 * colours are the plain look's colours for warnings and failures, such as a
 * message not delivered, a refusal and the connection's state.
 */

import type { ReactNode } from "react";
import { Text } from "react-native";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";
import { colors, TYPE, type TypeRoleName } from "../theme/tokens";

/** The kinds of text the app shows. */
export type TextVariant =
  "title" | "body" | "caption" | "warning" | "danger" | "onInk";

/** The role each variant is set in when no other is given. */
const VARIANT_ROLE: Readonly<Record<TextVariant, TypeRoleName>> = {
  title: "sheetTitle",
  body: "message",
  caption: "sheetSub",
  warning: "message",
  danger: "message",
  onInk: "message",
};

/** Props of `AppText`. */
export interface AppTextProps {
  readonly variant?: TextVariant;
  /** The type role to set the text in; the variant's own when absent. */
  readonly role?: TypeRoleName;
  readonly children: ReactNode;
  /** Whether the text may be selected and copied, as an id or address may. */
  readonly isSelectable?: boolean;
  readonly testID?: string;
}

const useStyles = themedStyles((theme) => ({
  title: { color: theme.palette.ink },
  body: { color: theme.palette.ink },
  caption: { color: theme.palette.grey },
  warning: { color: colors.warning },
  danger: { color: colors.danger },
  // Text on an ink block, such as a primary press's word.
  onInk: { color: theme.palette.paper },
}));

/** Text in one of the app's variants. Long text wraps; it is never cut off. */
export function AppText({
  variant = "body",
  role,
  children,
  isSelectable = false,
  testID,
}: AppTextProps) {
  const theme = useTheme();
  const styles = useStyles();
  const setting = typeStyle(TYPE[role ?? VARIANT_ROLE[variant]], theme);
  return (
    <Text
      style={[styles[variant], setting]}
      selectable={isSelectable}
      testID={testID}
    >
      {children}
    </Text>
  );
}
