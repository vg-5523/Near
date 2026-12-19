/**
 * The recorder bar, in the composer's place while there is a recording: how
 * long it has gone on, or that it waits or is on its way, with Discard and
 * Send. Send while it still records stops it and sends it.
 *
 * On a narrow phone, or with a large text, the keys stand under the sentence.
 */

import { View } from "react-native";
import { useElapsedMs } from "../hooks/useElapsedMs";
import type { RoomPageActions, VoicePart } from "../lib/roomPage";
import { COMPOSER } from "../theme/parts/composer";
import { RECORDER_BAR } from "../theme/parts/voice";
import { themedStyles } from "../theme/themedStyles";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";

type Bar = NonNullable<VoicePart["bar"]>;

/** Props of `RecorderBar`. */
export interface RecorderBarProps {
  readonly bar: Bar;
  readonly actions: RoomPageActions;
}

const useStyles = themedStyles((theme) => ({
  bar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-end",
    minHeight: COMPOSER.height,
    gap: RECORDER_BAR.gap,
    paddingHorizontal: RECORDER_BAR.padX,
    paddingVertical: RECORDER_BAR.padY,
    backgroundColor: theme.palette.paper,
  },
  words: { flexGrow: 1, flexShrink: 1 },
  keys: { flexDirection: "row", gap: RECORDER_BAR.gap },
}));

/** The sentence while it records, counting. */
function Counting({
  startedAtMs,
  maxMs,
}: {
  readonly startedAtMs: number;
  readonly maxMs: number;
}) {
  const elapsedMs = Math.min(useElapsedMs(startedAtMs), maxMs);
  return <AppText>{say("voice.recording", { elapsedMs, maxMs })}</AppText>;
}

function Sentence({ bar }: { readonly bar: Bar }) {
  switch (bar.phase) {
    case "starting":
      return <AppText variant="caption">{say("voice.starting")}</AppText>;
    case "recording":
      return <Counting startedAtMs={bar.startedAtMs} maxMs={bar.maxMs} />;
    case "waiting":
      return (
        <AppText>
          {say(bar.isAtMax ? "voice.stoppedAtMax" : "voice.waiting", {
            durationMs: bar.durationMs,
          })}
        </AppText>
      );
    case "sending":
      return <AppText variant="caption">{say("voice.sending")}</AppText>;
  }
}

/** The recorder bar. */
export function RecorderBar({ bar, actions }: RecorderBarProps) {
  const styles = useStyles();
  const canSend = bar.phase === "recording" || bar.phase === "waiting";
  return (
    <View style={styles.bar} testID="recorder-bar">
      <View style={styles.words}>
        <Sentence bar={bar} />
      </View>
      <View style={styles.keys}>
        <AppButton
          kind="secondary"
          label={say("voice.discard")}
          onPress={actions.discardVoice}
          isDisabled={bar.phase === "sending"}
          testID="voice-discard"
        />
        <AppButton
          label={say("chat.send")}
          onPress={actions.sendVoice}
          isDisabled={!canSend}
          testID="voice-send"
        />
      </View>
    </View>
  );
}
