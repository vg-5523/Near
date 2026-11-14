/**
 * The app's button: a label on a filled background, dimmed and inert while
 * disabled.
 */

import { Pressable, StyleSheet, Text } from "react-native";
import {
  colors,
  fontSize,
  fontWeight,
  minTouchSize,
  pressedOpacity,
  radius,
  space,
} from "../theme/tokens";

/** Props of `AppButton`. */
export interface AppButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly isDisabled?: boolean;
  readonly testID?: string;
}

/** A button with a text label. */
export function AppButton({
  label,
  onPress,
  isDisabled = false,
  testID,
}: AppButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        isDisabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: minTouchSize,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  disabled: { backgroundColor: colors.disabled },
  pressed: { opacity: pressedOpacity },
  label: {
    color: colors.primaryText,
    fontSize: fontSize.body,
    fontWeight: fontWeight.strong,
    textAlign: "center",
  },
});
