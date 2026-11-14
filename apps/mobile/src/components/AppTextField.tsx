/**
 * The app's text field, with its label above it: one line, or several for a
 * message being written.
 */

import { StyleSheet, TextInput, View } from "react-native";
import {
  borderWidth,
  colors,
  fontSize,
  minTouchSize,
  radius,
  space,
} from "../theme/tokens";
import { AppText } from "./AppText";

/** Props of `AppTextField`. */
export interface AppTextFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  /** Called when the user submits from the keyboard. A multiline field is submitted by its own button, not the return key. */
  readonly onSubmit?: () => void;
  readonly placeholder?: string;
  /** The most characters the field takes, as the field counts them. */
  readonly maxLength?: number;
  /** Whether the field grows to several lines, as a message being written does. */
  readonly isMultiline?: boolean;
  readonly keyboardType?: "default" | "numbers-and-punctuation";
  readonly testID?: string;
}

/** A labelled text field. */
export function AppTextField({
  label,
  value,
  onChangeText,
  onSubmit,
  placeholder,
  maxLength,
  isMultiline = false,
  keyboardType = "default",
  testID,
}: AppTextFieldProps) {
  return (
    <View style={styles.field}>
      <AppText variant="caption">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        submitBehavior={isMultiline ? "newline" : "blurAndSubmit"}
        returnKeyType={
          onSubmit === undefined || isMultiline ? "default" : "send"
        }
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        maxLength={maxLength}
        multiline={isMultiline}
        keyboardType={keyboardType}
        autoCapitalize="none"
        autoCorrect={false}
        style={[styles.input, isMultiline && styles.multiline]}
        testID={testID}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.xs },
  input: {
    minHeight: minTouchSize,
    borderColor: colors.border,
    borderWidth: borderWidth.thin,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    fontSize: fontSize.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  multiline: {
    paddingVertical: space.sm,
    textAlignVertical: "top",
  },
});
