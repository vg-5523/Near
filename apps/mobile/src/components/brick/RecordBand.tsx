/**
 * While a voice note is made, the message box is a yellow band to the edges
 * of the phone: how long it is, the sound as it comes, and Delete and Send.
 */

import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useElapsedMs } from "../../hooks/useElapsedMs";
import { useSampled } from "../../hooks/useSampled";
import type { RoomPageActions, VoicePart } from "../../lib/roomPage";
import { LEVEL_EVERY_MS } from "../../lib/voiceLevels";
import { VOICE, RECORD_BAND } from "../../theme/parts/brick";
import { BRICK_FIXED, BRICK_YOU } from "../../theme/tokens";
import { say } from "../../wording";
import { BlockWave } from "./BlockWave";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { Move } from "./Move";

type Bar = NonNullable<VoicePart["bar"]>;

/** Props of `RecordBand`. */
export interface RecordBandProps {
  readonly bar: Bar;
  readonly actions: RoomPageActions;
}

const styles = StyleSheet.create({
  band: {
    backgroundColor: BRICK_YOU.face,
    gap: RECORD_BAND.bandGap,
    paddingHorizontal: RECORD_BAND.bandPadX,
    paddingTop: RECORD_BAND.bandPadTop,
    paddingBottom: RECORD_BAND.bandPadBottom,
  },
  time: {
    flexDirection: "row",
    alignItems: "flex-end",
    flexWrap: "wrap",
    columnGap: RECORD_BAND.timeGap,
  },
  note: { paddingBottom: RECORD_BAND.notePadBottom },
  keys: {
    flexDirection: "row",
    alignItems: "center",
    gap: RECORD_BAND.keysGap,
  },
  send: { flexGrow: 1 },
});

/** A length of sound, with a word about it, over its wave. */
function Sound({
  ms,
  note,
  label,
  levels,
  columns,
}: {
  readonly ms: number;
  readonly note: string;
  /** What a screen reader says for the whole. */
  readonly label: string;
  readonly levels: readonly number[];
  readonly columns: number;
}) {
  return (
    <View accessible accessibilityLabel={label}>
      <View style={styles.time}>
        <BrickText
          role="recordTime"
          color={BRICK_FIXED.ink}
          testID="voice-time"
        >
          {say("voice.length", { ms })}
        </BrickText>
        <View style={styles.note}>
          <BrickText role="strong" color={BRICK_FIXED.ink}>
            {note}
          </BrickText>
        </View>
      </View>
      <BlockWave
        levels={levels}
        columns={columns}
        block={VOICE.recordBlock}
        color={BRICK_FIXED.ink}
        behind={BRICK_YOU.face}
      />
    </View>
  );
}

/** The recording under way. */
function Recording({
  bar: { startedAtMs, maxMs },
  voiceLevels,
}: {
  readonly bar: Extract<Bar, { phase: "recording" }>;
  readonly voiceLevels: RoomPageActions["voiceLevels"];
}) {
  const elapsedMs = Math.min(useElapsedMs(startedAtMs), maxMs);
  const levels = useSampled(voiceLevels, LEVEL_EVERY_MS);
  return (
    <Sound
      ms={elapsedMs}
      note={say("voice.recordingOf", { maxMs })}
      label={say("voice.recording", { elapsedMs, maxMs })}
      levels={levels}
      columns={VOICE.recordBars}
    />
  );
}

/** What is told of the recording, by its phase. */
function Telling({ bar, actions }: RecordBandProps) {
  switch (bar.phase) {
    case "starting":
      return (
        <BrickText role="strong" color={BRICK_FIXED.ink}>
          {say("voice.starting")}
        </BrickText>
      );
    case "recording":
      return <Recording bar={bar} voiceLevels={actions.voiceLevels} />;
    case "waiting":
    case "sending": {
      const { durationMs, bars } = bar;
      return (
        <Sound
          ms={durationMs}
          note={say("voice.recorded")}
          label={
            bar.phase === "sending"
              ? say("voice.sending")
              : say("voice.waiting", { durationMs })
          }
          levels={bars}
          columns={bars.length}
        />
      );
    }
  }
}

/** The band in the message box's place. */
export function RecordBand({ bar, actions }: RecordBandProps) {
  const isSending = bar.phase === "sending";
  return (
    <Move way="rise" style={styles.band} testID="recorder-bar">
      {bar.phase === "waiting" && bar.isAtMax ? (
        <View accessibilityLiveRegion="polite">
          <BrickText role="body" color={BRICK_FIXED.ink}>
            {say("voice.stoppedAtMax", { durationMs: bar.durationMs })}
          </BrickText>
        </View>
      ) : null}
      <Telling bar={bar} actions={actions} />
      <View style={styles.keys}>
        <BrickKey
          look="ink"
          word={say("voice.delete")}
          isDisabled={isSending}
          onPress={actions.discardVoice}
          testID="voice-discard"
        />
        <View style={styles.send}>
          <BrickKey
            look="inkGo"
            word={say("chat.send")}
            sign="arrow"
            isDisabled={bar.phase !== "recording" && bar.phase !== "waiting"}
            onPress={actions.sendVoice}
            testID="voice-send"
          />
        </View>
        {isSending ? (
          <ActivityIndicator size="small" color={BRICK_FIXED.ink} />
        ) : null}
      </View>
    </Move>
  );
}
