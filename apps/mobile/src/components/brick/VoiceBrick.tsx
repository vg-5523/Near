/**
 * A voice note in the conversation: a big play key, its sound as blocks that
 * fill as it plays, and its length. A press on the sound plays it, and moves
 * to the place pressed once it is playing.
 */

import { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type GestureResponderEvent,
} from "react-native";
import Animated from "react-native-reanimated";
import { useSampled } from "../../hooks/useSampled";
import type { RoomPageActions } from "../../lib/roomPage";
import type { MessageRow, VoicePhase } from "../../lib/transcriptRows";
import { playedBars, pressedMs } from "../../lib/voiceLevels";
import { VOICE, VOICE_BRICK } from "../../theme/parts/brick";
import { BRICK_FIXED, type BrickPair } from "../../theme/tokens";
import { say } from "../../wording";
import { BlockWave } from "./BlockWave";
import { BrickText } from "./BrickText";
import { Move, useGive } from "./Move";
import { PixelIcon } from "./PixelIcon";
import { useHoldToReact } from "./useHoldToReact";

/** How often the place reached is read while it plays. */
const POSITION_EVERY_MS = 100;

/** Props of `VoiceBrick`. */
export interface VoiceBrickProps extends Pick<
  RoomPageActions,
  "playVoice" | "seekVoice" | "voicePositionMs"
> {
  readonly row: MessageRow;
  readonly pair: BrickPair;
}

const styles = StyleSheet.create({
  brick: {
    minHeight: VOICE_BRICK.brickMinHeight,
    paddingVertical: VOICE_BRICK.brickPadY,
    paddingHorizontal: VOICE_BRICK.brickPadX,
    gap: VOICE_BRICK.brickGap,
  },
  line: {
    flexDirection: "row",
    alignItems: "center",
    gap: VOICE_BRICK.lineGap,
  },
  play: {
    width: VOICE.playKey,
    height: VOICE.playKey,
    alignItems: "center",
    justifyContent: "center",
  },
  sound: { flex: 1 },
  time: {
    minWidth: VOICE_BRICK.timeMinWidth,
    paddingTop: VOICE_BRICK.timePadTop,
  },
});

/** The length shown and the sound beside it, `positionMs` of it played; `null` while it stands at its start. */
function Sound({
  voice: { row, pair, playVoice, seekVoice },
  positionMs,
}: {
  readonly voice: VoiceBrickProps;
  readonly positionMs: number | null;
}) {
  const [width, setWidth] = useState(0);
  const hold = useHoldToReact(row);
  const durationMs = row.voiceMs ?? 0;
  const press = ({ nativeEvent }: GestureResponderEvent) => {
    // A browser gives the place within what was pressed under another name.
    const at: { readonly locationX?: number; readonly offsetX?: number } =
      nativeEvent;
    const x = at.locationX ?? at.offsetX;
    if (positionMs === null || x === undefined) {
      playVoice(row.key);
    } else {
      seekVoice(row.key, pressedMs(x, width, durationMs));
    }
  };
  return (
    <>
      <Pressable
        accessible={false}
        tabIndex={-1}
        onLayout={(event) => {
          setWidth(event.nativeEvent.layout.width);
        }}
        onPress={press}
        onLongPress={hold?.hold.onLongPress}
        delayLongPress={hold?.hold.delayLongPress}
        style={styles.sound}
        testID="voice-seek"
      >
        {/* Takes no press, so that a press is placed within the whole sound and not within a block. */}
        <View pointerEvents="none">
          <BlockWave
            levels={row.voiceBars ?? []}
            played={
              positionMs === null
                ? undefined
                : playedBars(positionMs, durationMs)
            }
            block={VOICE.block}
            color={pair.deep}
            behind={pair.face}
          />
        </View>
      </Pressable>
      <View style={styles.time}>
        <BrickText
          role="voiceTime"
          color={BRICK_FIXED.ink}
          align="right"
          lines={1}
          testID="voice-time"
        >
          {say("voice.length", { ms: positionMs ?? durationMs })}
        </BrickText>
      </View>
    </>
  );
}

/** The sound of a note that is playing or paused, as far as it has got. */
function MovingSound({ voice }: { readonly voice: VoiceBrickProps }) {
  const positionMs = useSampled(voice.voicePositionMs, POSITION_EVERY_MS);
  return (
    <Sound
      voice={voice}
      positionMs={Math.min(positionMs, voice.row.voiceMs ?? 0)}
    />
  );
}

/** What a screen reader says of the play key. */
function labelOf(phase: VoicePhase | null, durationMs: number): string {
  switch (phase) {
    case "loading":
      return say("voice.loading");
    case "playing":
      return say("voice.pause", { durationMs });
    default:
      return say("voice.play", { durationMs });
  }
}

/** The play key's face, which gives under a finger. */
function PlayFace({
  isPressed,
  color,
  children,
}: {
  readonly isPressed: boolean;
  readonly color: string;
  readonly children: ReactNode;
}) {
  return (
    <Animated.View
      style={[styles.play, { backgroundColor: color }, useGive(isPressed)]}
    >
      {children}
    </Animated.View>
  );
}

/** The play key: a spinner while the sound is fetched, and two bars while it plays. */
function PlayKey({ row, pair, playVoice }: VoiceBrickProps) {
  const { key, voicePhase } = row;
  const sign = voicePhase === "playing" ? "pause" : "play";
  const [atFirst] = useState(sign);
  const press = () => {
    playVoice(key);
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={labelOf(voicePhase, row.voiceMs ?? 0)}
      onPress={press}
      onAccessibilityTap={press}
      {...useHoldToReact(row)?.hold}
      testID="voice-play"
    >
      {({ pressed }) => (
        <PlayFace isPressed={pressed} color={pair.deep}>
          {voicePhase === "loading" ? (
            <ActivityIndicator size="small" color={pair.face} />
          ) : (
            <Move key={sign} way="pop" isNew={sign !== atFirst}>
              <PixelIcon name={sign} height={28} color={pair.face} />
            </Move>
          )}
        </PlayFace>
      )}
    </Pressable>
  );
}

/** A voice note's brick. */
export function VoiceBrick(props: VoiceBrickProps) {
  const { isOwn, name, voicePhase } = props.row;
  const { face, deep } = props.pair;
  return (
    <View style={[styles.brick, { backgroundColor: face }]}>
      {isOwn ? null : (
        <BrickText role="sender" color={deep} testID="sender">
          {name}
        </BrickText>
      )}
      {voicePhase === "gone" ? (
        <BrickText role="body" color={BRICK_FIXED.ink} testID="voice-gone">
          {say("voice.gone")}
        </BrickText>
      ) : (
        <View style={styles.line}>
          <PlayKey {...props} />
          {voicePhase === "playing" || voicePhase === "paused" ? (
            <MovingSound voice={props} />
          ) : (
            <Sound voice={props} positionMs={null} />
          )}
        </View>
      )}
    </View>
  );
}
