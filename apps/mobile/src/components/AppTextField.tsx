/**
 * The app's text field, with its label above it: one line, or several for a
 * message being written, growing up to a capped height and then scrolling.
 */

import {
  useImperativeHandle,
  useRef,
  type ComponentRef,
  type Ref,
} from "react";
import { StyleSheet, TextInput, View } from "react-native";
import {
  borderWidth,
  colors,
  fontSize,
  maxFieldHeight,
  minTouchSize,
  radius,
  space,
} from "../theme/tokens";
import { AppText } from "./AppText";

/** What a caller can do to a field from outside. */
export interface AppTextFieldHandle {
  /** Puts the cursor in the field, opening the keyboard. */
  focus(): void;
}

/** Props of `AppTextField`. */
export interface AppTextFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  /** Called when the user submits from the keyboard. A multiline field is submitted by its own button, not the return key. */
  readonly onSubmit?: () => void;
  /** Whether the field keeps the focus, and the keyboard stays open, after a submit, as a composer does between messages. */
  readonly keepsFocusOnSubmit?: boolean;
  readonly placeholder?: string;
  /**
   * The most characters the field takes, counted in UTF-16 units as React
   * Native counts them: an emoji outside the basic plane counts as two. A limit
   * in code points is the caller's to enforce.
   */
  readonly maxLength?: number;
  /** Whether the field grows to several lines, as a message being written does. */
  readonly isMultiline?: boolean;
  readonly autoCapitalize?: "none" | "sentences" | "words" | "characters";
  readonly isAutoCorrected?: boolean;
  readonly keyboardType?: "default" | "numbers-and-punctuation";
  /** Receives the field's handle, for focusing it from outside. */
  readonly ref?: Ref<AppTextFieldHandle>;
  readonly testID?: string;
}

function submitBehaviorOf(
  isMultiline: boolean,
  keepsFocusOnSubmit: boolean,
): "newline" | "submit" | "blurAndSubmit" {
  if (isMultiline) {
    return "newline";
  }
  return keepsFocusOnSubmit ? "submit" : "blurAndSubmit";
}

/** A labelled text field. */
export function AppTextField({
  label,
  value,
  onChangeText,
  onSubmit,
  keepsFocusOnSubmit = false,
  placeholder,
  maxLength,
  isMultiline = false,
  autoCapitalize = "none",
  isAutoCorrected = false,
  keyboardType = "default",
  ref,
  testID,
}: AppTextFieldProps) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => ({
    focus: () => {
      input.current?.focus();
    },
  }));
  return (
    <View style={styles.field}>
      <AppText variant="caption">{label}</AppText>
      <TextInput
        ref={input}
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        submitBehavior={submitBehaviorOf(isMultiline, keepsFocusOnSubmit)}
        // eslint-disable-next-line @typescript-eslint/no-deprecated -- react-native-web ignores submitBehavior and keeps the focus on submit only when this is false
        blurOnSubmit={
          submitBehaviorOf(isMultiline, keepsFocusOnSubmit) === "blurAndSubmit"
        }
        returnKeyType={
          onSubmit === undefined || isMultiline ? "default" : "send"
        }
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        maxLength={maxLength}
        multiline={isMultiline}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={isAutoCorrected}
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
    maxHeight: maxFieldHeight,
    paddingVertical: space.sm,
    textAlignVertical: "top",
  },
});
