/** Text on the room page: one of its type roles in one colour. Long text wraps unless `lines` says how many it may take. */

import type { ReactNode } from "react";
import { Platform, Text } from "react-native";
import { tightLineSpace, typeStyle } from "../../theme/theme";
import { useTheme } from "../../theme/ThemeProvider";
import { BRICK_TYPE, type BrickTypeRole } from "../../theme/tokens";

/** Props of `BrickText`. */
export interface BrickTextProps {
  readonly role: BrickTypeRole;
  readonly color: string;
  readonly children: ReactNode;
  /** The most lines it takes before it is cut with an ellipsis. */
  readonly lines?: number | undefined;
  /** Whether it may be selected and copied. */
  readonly isSelectable?: boolean;
  readonly align?: "left" | "right" | "center";
  /** Whether a screen reader can jump to it as a heading. */
  readonly isHeading?: boolean;
  readonly testID?: string;
}

/** Text in one role and one colour. */
export function BrickText({
  role,
  color,
  children,
  lines,
  isSelectable = false,
  align = "left",
  isHeading = false,
  testID,
}: BrickTextProps) {
  const theme = useTheme();
  return (
    <Text
      style={[
        typeStyle(BRICK_TYPE[role], theme),
        Platform.OS === "ios" ? tightLineSpace(BRICK_TYPE[role], theme) : null,
        { color, textAlign: align },
      ]}
      numberOfLines={lines}
      selectable={isSelectable}
      role={isHeading ? "heading" : undefined}
      testID={testID}
    >
      {children}
    </Text>
  );
}
