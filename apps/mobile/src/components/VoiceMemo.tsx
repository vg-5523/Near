/**
 * A voice memo in the conversation: one press, a pill with the play or pause
 * sign, the memo's waveform and its length, filled in ink when it is the
 * reader's own. While it plays the waveform fills and the length counts up;
 * paused, both stay where they are. In both, a press on the waveform plays the
 * memo on from the part pressed. A memo that can no longer be played is a
 * sentence in its place.
 *
 * Where the sound is comes from `voicePositionMs`, read here while it plays
 * or is paused, so that nothing but this pill is drawn again as it moves.
 */

import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type GestureResponderEvent,
} from "react-native";
import { useSampled } from "../hooks/useSampled";
import type { RoomPageActions } from "../lib/roomPage";
import type { VoicePhase } from "../lib/transcriptRows";
import { playedBars, pressedMs } from "../lib/voiceLevels";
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
  readonly seekVoice: RoomPageActions["seekVoice"];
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
  // As high as the pill, so that a press need not hit a bar.
  places: { flex: 1, flexDirection: "row", alignSelf: "stretch" },
  bars: { flex: 1, flexDirection: "row", alignItems: "center" },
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

/** How far from the left of what was pressed a press was, which a phone and a browser name differently; `null` when the press had no place. */
function pressedX({ nativeEvent }: GestureResponderEvent): number | null {
  const at: { readonly locationX?: number; readonly offsetX?: number } =
    nativeEvent;
  return at.locationX ?? at.offsetX ?? null;
}

/**
 * The waveform of a memo that plays or is paused: a press on it plays the memo
 * on from there. A screen reader is offered the pill's own press only.
 */
function PlacedWave({
  memo,
  positionMs,
}: {
  readonly memo: VoiceMemoProps;
  readonly positionMs: number;
}) {
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const { memoKey, isOwn, durationMs, bars, playVoice, seekVoice } = memo;
  return (
    <Pressable
      accessible={false}
      tabIndex={-1}
      onLayout={(event) => {
        setWidth(event.nativeEvent.layout.width);
      }}
      onPress={(event) => {
        const x = pressedX(event);
        if (x === null) {
          playVoice(memoKey);
        } else {
          seekVoice(memoKey, pressedMs(x, width, durationMs));
        }
      }}
      style={styles.places}
      testID="voice-seek"
    >
      {/* Takes no press, so that a press is placed within the whole waveform and not within a bar. */}
      <View style={styles.bars} pointerEvents="none">
        <Waveform
          bars={bars}
          on={isOwn ? "ink" : "paper"}
          played={playedBars(positionMs, durationMs)}
        />
      </View>
    </Pressable>
  );
}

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
  return (
    <>
      {positionMs === null ? (
        <Waveform bars={bars} on={isOwn ? "ink" : "paper"} />
      ) : (
        <PlacedWave memo={memo} positionMs={positionMs} />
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
  const press = () => {
    playVoice(memoKey);
  };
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
        onPress={press}
        // Without it VoiceOver touches the middle of the pill, which is the waveform.
        onAccessibilityTap={press}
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
