/**
 * The app's text field, with its label above it: text on a writing line, with
 * no box, on one line or several for a message being written, growing up to a
 * capped height and then scrolling.
 *
 * Its text is set in the draft's role at the theme's text factor, so it
 * follows the theme's overrides as `AppText` does.
 */

import {
  useImperativeHandle,
  useRef,
  type ComponentRef,
  type Ref,
} from "react";
import { TextInput, View } from "react-native";
import { FIELD } from "../theme/parts/shared";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";
import { maxFieldHeight, PRESS_MIN, STROKE, TYPE } from "../theme/tokens";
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
  const theme = useTheme();
  const styles = useStyles();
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
        placeholderTextColor={theme.palette.grey}
        maxLength={maxLength}
        multiline={isMultiline}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={isAutoCorrected}
        style={[
          styles.input,
          typeStyle(TYPE.draft, theme),
          isMultiline && styles.multiline,
        ]}
        testID={testID}
      />
    </View>
  );
}

const useStyles = themedStyles((theme) => ({
  field: { gap: FIELD.labelGap },
  input: {
    minHeight: PRESS_MIN,
    paddingTop: FIELD.padTop,
    paddingBottom: FIELD.padBottom,
    paddingHorizontal: 0,
    borderBottomWidth: STROKE.line,
    borderBottomColor: theme.palette.ink,
    color: theme.palette.ink,
  },
  multiline: {
    maxHeight: maxFieldHeight,
    textAlignVertical: "top",
  },
}));
