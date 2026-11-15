/**
 * The app's press with a word: the primary block, solid ink with the one
 * turned corner; the secondary L-turn, an ink side and foot meeting in that
 * corner; and the off form either takes while it cannot work, a dashed outline
 * with a grey word, inert.
 *
 * Its least height is the smallest press; it grows with its word at a large
 * text scale and is never given a height.
 */

import { Pressable, View } from "react-native";
import { PRIMARY_PRESS, SECONDARY_PRESS } from "../theme/parts/shared";
import { themedStyles } from "../theme/themedStyles";
import { PRESS_MIN, STROKE, TURN, pressedOpacity } from "../theme/tokens";
import { AppText } from "./AppText";

/** Which press: the primary block, or the secondary L-turn for a lesser action beside it. */
export type ButtonKind = "primary" | "secondary";

/** Props of `AppButton`. */
export interface AppButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly kind?: ButtonKind;
  readonly isDisabled?: boolean;
  readonly testID?: string;
}

const useStyles = themedStyles((theme) => ({
  press: {
    minHeight: PRESS_MIN,
    minWidth: PRESS_MIN,
    justifyContent: "center",
    alignItems: "center",
  },
  primary: {
    paddingHorizontal: PRIMARY_PRESS.padX,
    backgroundColor: theme.palette.ink,
    borderBottomLeftRadius: TURN.block,
  },
  secondary: {
    alignItems: "flex-start",
    paddingLeft: SECONDARY_PRESS.padLeft,
    paddingRight: SECONDARY_PRESS.padRight,
    borderLeftWidth: STROKE.line,
    borderBottomWidth: STROKE.line,
    borderColor: theme.palette.ink,
    borderBottomLeftRadius: TURN.key,
  },
  off: {
    paddingHorizontal: PRIMARY_PRESS.padX,
    borderWidth: STROKE.line,
    borderStyle: "dashed",
    borderColor: theme.palette.faint,
    borderBottomLeftRadius: TURN.block,
  },
  pressed: { opacity: pressedOpacity },
  // The word sits in its own box, so a long word wraps inside the press.
  word: { flexShrink: 1 },
}));

/** The press's word, set and coloured for its form. */
function PressWord({
  form,
  label,
}: {
  readonly form: "primary" | "secondary" | "off";
  readonly label: string;
}) {
  switch (form) {
    case "primary":
      return (
        <AppText role="keyPrimary" variant="onInk">
          {label}
        </AppText>
      );
    case "secondary":
      return <AppText role="keySecondary">{label}</AppText>;
    case "off":
      return (
        <AppText role="keyPrimary" variant="caption">
          {label}
        </AppText>
      );
  }
}

/** A press with a word. */
export function AppButton({
  label,
  onPress,
  kind = "primary",
  isDisabled = false,
  testID,
}: AppButtonProps) {
  const styles = useStyles();
  const form = isDisabled ? "off" : kind;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.press,
        styles[form],
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.word}>
        <PressWord form={form} label={label} />
      </View>
    </Pressable>
  );
}
