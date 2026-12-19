/**
 * The recorder bar, in the composer's place while there is a recording: a bin
 * that discards it, a pill with its waveform and its length, and an arrow
 * that sends it. While it records the waveform grows and the length counts;
 * the arrow then stops the recording and sends it. Once it has stopped, the
 * pill holds the whole waveform.
 *
 * A recording stopped by the longest length says so over the bar. Every state
 * has its sentence for a screen reader, on the pill.
 */

import { ActivityIndicator, Pressable, View } from "react-native";
import { useElapsedMs } from "../hooks/useElapsedMs";
import { useSampled } from "../hooks/useSampled";
import type { RoomPageActions, VoicePart } from "../lib/roomPage";
import { LEVEL_EVERY_MS } from "../lib/voiceLevels";
import { RECORDER_BAR, VOICE_PILL } from "../theme/parts/voice";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";
import { PRESS_MIN, colors, pressedOpacity } from "../theme/tokens";
import { say } from "../wording";
import { AppText } from "./AppText";
import { VoiceGlyph } from "./VoiceGlyph";
import { LiveWaveform, Waveform } from "./Waveform";

type Bar = NonNullable<VoicePart["bar"]>;

/** Props of `RecorderBar`. */
export interface RecorderBarProps {
  readonly bar: Bar;
  readonly actions: RoomPageActions;
}

const useStyles = themedStyles((theme) => ({
  whole: {
    paddingHorizontal: RECORDER_BAR.padX,
    paddingVertical: RECORDER_BAR.padY,
    gap: RECORDER_BAR.sentenceGap,
    backgroundColor: theme.palette.paper,
  },
  bar: {
    minHeight: RECORDER_BAR.height,
    flexDirection: "row",
    alignItems: "center",
    gap: RECORDER_BAR.gap,
  },
  pill: {
    flex: 1,
    minHeight: VOICE_PILL.height,
    flexDirection: "row",
    alignItems: "center",
    gap: VOICE_PILL.gap,
    paddingHorizontal: VOICE_PILL.padX,
    borderRadius: VOICE_PILL.radius,
    backgroundColor: theme.palette.ink,
  },
  // A large text wraps inside the pill, which grows with it.
  words: { flex: 1, paddingVertical: RECORDER_BAR.wordsPadY },
  dot: {
    width: RECORDER_BAR.dot,
    height: RECORDER_BAR.dot,
    borderRadius: RECORDER_BAR.dotRadius,
    backgroundColor: colors.danger,
  },
  key: {
    width: PRESS_MIN,
    height: PRESS_MIN,
    borderRadius: RECORDER_BAR.keyRadius,
    alignItems: "center",
    justifyContent: "center",
  },
  send: { backgroundColor: theme.palette.ink },
  sendOff: { backgroundColor: theme.palette.grey },
  pressed: { opacity: pressedOpacity },
}));

function Length({ ms }: { readonly ms: number }) {
  return (
    <AppText variant="onInk" role="status" testID="voice-time">
      {say("voice.length", { ms })}
    </AppText>
  );
}

/** The pill while it records. */
function Recording({
  startedAtMs,
  maxMs,
  voiceLevels,
}: {
  readonly startedAtMs: number;
  readonly maxMs: number;
  readonly voiceLevels: RoomPageActions["voiceLevels"];
}) {
  const styles = useStyles();
  const elapsedMs = Math.min(useElapsedMs(startedAtMs), maxMs);
  const levels = useSampled(voiceLevels, LEVEL_EVERY_MS);
  return (
    <View
      style={styles.pill}
      accessible
      accessibilityLabel={say("voice.recording", { elapsedMs, maxMs })}
    >
      <View style={styles.dot} />
      <LiveWaveform levels={levels} on="ink" />
      <Length ms={elapsedMs} />
    </View>
  );
}

function Pill({ bar, actions }: RecorderBarProps) {
  const styles = useStyles();
  switch (bar.phase) {
    case "starting":
      return (
        <View style={styles.pill}>
          <View style={styles.words}>
            <AppText variant="onInk" role="sheetSub">
              {say("voice.starting")}
            </AppText>
          </View>
        </View>
      );
    case "recording":
      return (
        <Recording
          startedAtMs={bar.startedAtMs}
          maxMs={bar.maxMs}
          voiceLevels={actions.voiceLevels}
        />
      );
    case "waiting":
    case "sending":
      return (
        <View
          style={styles.pill}
          accessible
          accessibilityLabel={
            bar.phase === "sending"
              ? say("voice.sending")
              : say("voice.waiting", { durationMs: bar.durationMs })
          }
        >
          <Waveform bars={bar.bars} on="ink" />
          <Length ms={bar.durationMs} />
        </View>
      );
  }
}

/** The bin. */
function DiscardKey({ bar, actions }: RecorderBarProps) {
  const styles = useStyles();
  const isOff = bar.phase === "sending";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={say("voice.discard")}
      accessibilityState={{ disabled: isOff }}
      disabled={isOff}
      onPress={actions.discardVoice}
      style={({ pressed }) => [styles.key, pressed && styles.pressed]}
      testID="voice-discard"
    >
      <VoiceGlyph kind="bin" color={isOff ? "grey" : "ink"} />
    </Pressable>
  );
}

/** The arrow, or that the memo is on its way. */
function SendKey({ bar, actions }: RecorderBarProps) {
  const styles = useStyles();
  const { paper } = useTheme().palette;
  const isOn = bar.phase === "recording" || bar.phase === "waiting";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={say("chat.send")}
      accessibilityState={{ disabled: !isOn }}
      disabled={!isOn}
      onPress={actions.sendVoice}
      style={({ pressed }) => [
        styles.key,
        isOn ? styles.send : styles.sendOff,
        pressed && styles.pressed,
      ]}
      testID="voice-send"
    >
      {bar.phase === "sending" ? (
        <ActivityIndicator size="small" color={paper} />
      ) : (
        <VoiceGlyph kind="send" color="paper" />
      )}
    </Pressable>
  );
}

/** The recorder bar. */
export function RecorderBar({ bar, actions }: RecorderBarProps) {
  const styles = useStyles();
  return (
    <View style={styles.whole} testID="recorder-bar">
      {bar.phase === "waiting" && bar.isAtMax ? (
        <View accessibilityLiveRegion="polite">
          <AppText variant="caption">
            {say("voice.stoppedAtMax", { durationMs: bar.durationMs })}
          </AppText>
        </View>
      ) : null}
      <View style={styles.bar}>
        <DiscardKey bar={bar} actions={actions} />
        <Pill bar={bar} actions={actions} />
        <SendKey bar={bar} actions={actions} />
      </View>
    </View>
  );
}
