/**
 * The app's single-line text field, with its label above it.
 */

import { StyleSheet, TextInput, View } from "react-native";
import { colors, fontSize, minTouchSize, radius, space } from "../theme/tokens";
import { AppText } from "./AppText";

/** Props of `AppTextField`. */
export interface AppTextFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly keyboardType?: "default" | "numbers-and-punctuation";
  readonly testID?: string;
}

/** A labelled single-line text field. */
export function AppTextField({
  label,
  value,
  onChangeText,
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
        keyboardType={keyboardType}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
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
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    fontSize: fontSize.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
});
