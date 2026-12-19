/**
 * A voice memo in the conversation: one press, a pill with the play or pause
 * sign, the memo's waveform and its length, filled in ink when it is the
 * reader's own. While it plays the waveform fills and the length counts up;
 * paused, both stay where they are. A memo that can no longer be played is a
 * sentence in its place.
 *
 * Where the sound is comes from `voicePositionMs`, read here while it plays
 * or is paused, so that nothing but this pill is drawn again as it moves.
 */

import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSampled } from "../hooks/useSampled";
import type { RoomPageActions } from "../lib/roomPage";
import type { VoicePhase } from "../lib/transcriptRows";
import { playedBars } from "../lib/voiceLevels";
import { GLYPH_BOX, VOICE_PILL } from "../theme/parts/voice";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";
import { TYPE, pressedOpacity } from "../theme/tokens";
import { say } from "../wording";
import { VoiceGlyph } from "./VoiceGlyph";
import { Waveform } from "./Waveform";

/** How often the place in the sound is read. */
const POSITION_EVERY_MS = 100;

/** Props of `VoiceMemo`. */
export interface VoiceMemoProps {
  /** The memo's row's key. */
  readonly memoKey: string;
  readonly isOwn: boolean;
  readonly durationMs: number;
  readonly bars: readonly number[];
  readonly phase: VoicePhase;
  readonly playVoice: RoomPageActions["playVoice"];
  readonly voicePositionMs: RoomPageActions["voicePositionMs"];
}

const useStyles = themedStyles((theme) => ({
  line: {
    flexDirection: "row",
    marginTop: VOICE_PILL.above,
    marginBottom: VOICE_PILL.above,
  },
  pill: {
    flex: 1,
    maxWidth: VOICE_PILL.maxWidth,
    minHeight: VOICE_PILL.height,
    flexDirection: "row",
    alignItems: "center",
    gap: VOICE_PILL.gap,
    paddingHorizontal: VOICE_PILL.padX,
    borderRadius: VOICE_PILL.radius,
    borderWidth: VOICE_PILL.edge,
  },
  own: { backgroundColor: theme.palette.ink, borderColor: theme.palette.ink },
  others: {
    backgroundColor: theme.palette.raised,
    borderColor: theme.palette.rule,
  },
  pressed: { opacity: pressedOpacity },
  sign: { width: GLYPH_BOX, height: GLYPH_BOX, justifyContent: "center" },
  time: {
    ...typeStyle(TYPE.status, theme),
    fontVariant: ["tabular-nums"],
  },
  timeOwn: { color: theme.palette.paper },
  timeOthers: { color: theme.palette.ink },
  gone: {
    ...typeStyle(TYPE.status, theme),
    color: theme.palette.grey,
    paddingVertical: VOICE_PILL.above,
  },
}));

/** The waveform and the time beside it. */
function Wave({
  memo,
  positionMs,
}: {
  readonly memo: VoiceMemoProps;
  /** `null` while it neither plays nor is paused. */
  readonly positionMs: number | null;
}) {
  const styles = useStyles();
  const { bars, durationMs, isOwn } = memo;
  const on = isOwn ? "ink" : "paper";
  return (
    <>
      {positionMs === null ? (
        <Waveform bars={bars} on={on} />
      ) : (
        <Waveform
          bars={bars}
          on={on}
          played={playedBars(positionMs, durationMs)}
        />
      )}
      <Text
        style={[styles.time, isOwn ? styles.timeOwn : styles.timeOthers]}
        testID="voice-time"
      >
        {say("voice.length", { ms: positionMs ?? durationMs })}
      </Text>
    </>
  );
}

/** The waveform of a memo that plays or is paused. */
function MovingWave({ memo }: { readonly memo: VoiceMemoProps }) {
  const positionMs = useSampled(memo.voicePositionMs, POSITION_EVERY_MS);
  return (
    <Wave memo={memo} positionMs={Math.min(positionMs, memo.durationMs)} />
  );
}

function Sign({
  phase,
  color,
}: {
  readonly phase: VoicePhase;
  readonly color: "ink" | "paper";
}) {
  const styles = useStyles();
  const drawn = useTheme().palette[color];
  return (
    <View style={styles.sign}>
      {phase === "loading" ? (
        <ActivityIndicator size="small" color={drawn} />
      ) : (
        <VoiceGlyph
          kind={phase === "playing" ? "pause" : "play"}
          color={color}
        />
      )}
    </View>
  );
}

/** What the press says to a screen reader. */
function labelOf(phase: VoicePhase, durationMs: number): string {
  switch (phase) {
    case "loading":
      return say("voice.loading");
    case "playing":
      return say("voice.pause", { durationMs });
    default:
      return say("voice.play", { durationMs });
  }
}

/** A memo's pill, or that it is gone. */
export function VoiceMemo(props: VoiceMemoProps) {
  const styles = useStyles();
  const { memoKey, isOwn, durationMs, phase, playVoice } = props;
  if (phase === "gone") {
    return (
      <Text style={styles.gone} testID="voice-gone">
        {say("voice.gone")}
      </Text>
    );
  }
  return (
    <View style={styles.line}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={labelOf(phase, durationMs)}
        onPress={() => {
          playVoice(memoKey);
        }}
        style={({ pressed }) => [
          styles.pill,
          isOwn ? styles.own : styles.others,
          pressed && styles.pressed,
        ]}
        testID="voice-play"
      >
        <Sign phase={phase} color={isOwn ? "paper" : "ink"} />
        {phase === "playing" || phase === "paused" ? (
          <MovingWave memo={props} />
        ) : (
          <Wave memo={props} positionMs={null} />
        )}
      </Pressable>
    </View>
  );
}
