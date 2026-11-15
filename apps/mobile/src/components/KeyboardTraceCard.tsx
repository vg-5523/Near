/**
 * DIAG(web-keyboard): the debug screen's record of what the browser reported
 * while the keyboard opened and closed, newest first, with the browser's
 * user agent at its head. The debug screen shows it on the web only.
 */

import { StyleSheet, View } from "react-native";
import { useKeyboardSamples } from "../hooks/useWebTraces";
import type { KeyboardSample } from "../lib/keyboardTrace";
import { colors, radius, space } from "../theme/tokens";
import { say } from "../wording";
import { AppText } from "./AppText";

/** The browser's user agent; empty where there is none. */
function userAgent(): string {
  return typeof navigator === "undefined" ? "" : navigator.userAgent;
}

function SampleRow({ sample }: { sample: KeyboardSample }) {
  return (
    <View style={styles.sample}>
      <AppText variant="caption">
        {say("debug.keyboard.heading", { sample })}
      </AppText>
      <AppText isSelectable>{say("debug.keyboard.shown", { sample })}</AppText>
      <AppText isSelectable>{say("debug.keyboard.window", { sample })}</AppText>
      <AppText isSelectable>{say("debug.keyboard.frame", { sample })}</AppText>
    </View>
  );
}

/** The record of keyboard measures. */
export function KeyboardTraceCard() {
  const samples = useKeyboardSamples();
  return (
    <View style={styles.card} testID="diag-keyboard">
      <AppText variant="title">{say("debug.section.keyboard")}</AppText>
      <AppText variant="caption">{say("debug.keyboard.intro")}</AppText>
      <AppText isSelectable>
        {say("debug.keyboard.browser", { userAgent: userAgent() })}
      </AppText>
      {samples.length === 0 ? (
        <AppText>{say("debug.keyboard.none")}</AppText>
      ) : (
        samples.map((sample, index) => (
          <SampleRow
            key={`${String(sample.atMs)}-${String(index)}`}
            sample={sample}
          />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.sm },
  sample: {
    gap: space.xs,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
});
