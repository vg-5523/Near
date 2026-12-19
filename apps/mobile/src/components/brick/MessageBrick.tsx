/**
 * One message: its words on a brick in its sender's colour, with their name
 * on the first of a run. The reader's own line shows how it stands until it
 * is delivered: paler while it goes, hollow with the reason and a key when it
 * could not.
 */

import { memo, useEffect, useState, type ReactNode } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useDropIn } from "../../hooks/useDropIn";
import { pairOf } from "../../lib/personLook";
import type { RoomPageActions } from "../../lib/roomPage";
import type { MessageRow } from "../../lib/transcriptRows";
import { BRICK, DROP, TILE, MESSAGE_BRICK } from "../../theme/parts/brick";
import { MESSAGE_ROW } from "../../theme/parts/transcript";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { MessageRun } from "./MessageRun";
import { useGround } from "./useGround";
import { VoiceBrick } from "./VoiceBrick";

/** How long a line may be on its way before the page says so. */
const ON_ITS_WAY_AFTER_MS = 1_000;

/** Props of `MessageBrick`. */
export interface MessageBrickProps extends Pick<
  RoomPageActions,
  "tryAgain" | "playVoice" | "seekVoice" | "voicePositionMs"
> {
  readonly row: MessageRow;
  /** Whether it begins its sender's run. */
  readonly isHead: boolean;
  /** Whether it came while the page was open, and drops into place. */
  readonly isNew: boolean;
}

const styles = StyleSheet.create({
  brick: {
    minHeight: BRICK.minHeight,
    maxWidth: BRICK.widest,
    paddingHorizontal: BRICK.padX,
    paddingVertical: BRICK.padY,
    justifyContent: "center",
  },
  ownHead: { minHeight: TILE.message },
  onItsWay: { opacity: MESSAGE_BRICK.onItsWayOpacity },
  failed: { borderWidth: MESSAGE_BRICK.failedBorder },
  why: {
    alignItems: "flex-end",
    gap: MESSAGE_BRICK.whyGap,
    maxWidth: MESSAGE_BRICK.whyMaxWidth,
    paddingTop: MESSAGE_BRICK.whyPadTop,
    paddingRight: MESSAGE_BRICK.whyPadRight,
    paddingBottom: MESSAGE_BRICK.whyPadBottom,
  },
});

/** Its children, once a line has been on its way for a while. */
function AfterAWhile({ children }: { readonly children: ReactNode }) {
  const [isLate, setIsLate] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLate(true);
    }, ON_ITS_WAY_AFTER_MS);
    return () => {
      clearTimeout(timer);
    };
  }, []);
  return isLate ? children : null;
}

/** How the reader's own line stands, under it; nothing once it is delivered. */
function Standing({
  row: { key, state, stateSentence, tryAgainWord },
  tryAgain,
}: Pick<MessageBrickProps, "row" | "tryAgain">) {
  const { soft, failed } = useGround();
  if (state === null || stateSentence === null) {
    return null;
  }
  const isFailed = state === "notDelivered" || state === "refused";
  const sentence = (
    <BrickText
      role="note"
      color={isFailed ? failed : soft}
      align="right"
      testID="message-state"
    >
      {say(stateSentence)}
    </BrickText>
  );
  return isFailed ? (
    <View style={styles.why} accessibilityLiveRegion="polite">
      {sentence}
      {tryAgainWord === null ? null : (
        <BrickKey
          look="go"
          size="small"
          word={say(tryAgainWord)}
          onPress={() => {
            tryAgain(key);
          }}
          testID="try-again"
        />
      )}
    </View>
  ) : (
    <AfterAWhile>
      <View style={styles.why}>{sentence}</View>
    </AfterAWhile>
  );
}

function MessageBrickView({
  row,
  isHead,
  isNew,
  tryAgain,
  playVoice,
  seekVoice,
  voicePositionMs,
}: MessageBrickProps) {
  const { text: onGround } = useGround();
  const { isOwn, name, figure, state } = row;
  // The reader's line falls when they send it, and not again when the server has it.
  const drop = useDropIn(isNew && (!isOwn || state !== null), DROP);
  const pair = pairOf(figure, isOwn);
  const speaker = { name, figure, isReader: isOwn };
  if (row.voicePhase !== null) {
    return (
      <MessageRun speaker={speaker} isHead={isHead} isWide testID="message-row">
        <Animated.View style={drop}>
          <VoiceBrick
            row={row}
            pair={pair}
            playVoice={playVoice}
            seekVoice={seekVoice}
            voicePositionMs={voicePositionMs}
          />
        </Animated.View>
      </MessageRun>
    );
  }
  const isFailed = state === "notDelivered" || state === "refused";
  return (
    <MessageRun speaker={speaker} isHead={isHead} testID="message-row">
      <Animated.View
        style={[
          styles.brick,
          isOwn && isHead ? styles.ownHead : null,
          isFailed
            ? [styles.failed, { borderColor: onGround }]
            : { backgroundColor: pair.face },
          drop,
        ]}
      >
        <View style={state === "pending" ? styles.onItsWay : null}>
          {isHead && !isOwn ? (
            <BrickText role="sender" color={pair.deep} testID="sender">
              {name}
            </BrickText>
          ) : null}
          <BrickText
            role="message"
            color={isFailed ? onGround : BRICK_FIXED.ink}
            lines={state === "refused" ? MESSAGE_ROW.refusedLines : undefined}
            isSelectable
            testID="message-text"
          >
            {row.text}
          </BrickText>
        </View>
      </Animated.View>
      <Standing row={row} tryAgain={tryAgain} />
    </MessageRun>
  );
}

/** One message, drawn again only when it changes. */
export const MessageBrick = memo(MessageBrickView);
