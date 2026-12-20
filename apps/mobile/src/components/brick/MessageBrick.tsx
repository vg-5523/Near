/**
 * One message: its words on a brick in its sender's colour, with their name
 * on the first of a run. The reader's own line shows how it stands until it
 * is delivered: paler while it goes, hollow with the reason and a key when it
 * could not.
 */

import { memo, useEffect, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { pairOf } from "../../lib/personLook";
import type { RoomPageActions } from "../../lib/roomPage";
import type { MessageRow } from "../../lib/transcriptRows";
import { BRICK, TILE, MESSAGE_BRICK } from "../../theme/parts/brick";
import { MOTION_MS } from "../../theme/parts/motion";
import { MESSAGE_ROW } from "../../theme/parts/transcript";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { MessageRun } from "./MessageRun";
import { Move, useGliding } from "./Move";
import { ReactionChips } from "./ReactionChips";
import { useGround } from "./useGround";
import { useHoldToReact } from "./useHoldToReact";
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
  /** Opens the members page with the sender picked; run when their tile is pressed. */
  readonly pickMember: RoomPageActions["pickMember"];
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
  here: { opacity: 1 },
  failed: { borderWidth: MESSAGE_BRICK.failedBorder },
  held: { flexShrink: 1, cursor: "auto" },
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

/** A brick, to be held to react to it once it is delivered. It is the same element before and after, so that the brick stays as it is drawn. */
function Held({
  row,
  children,
}: {
  readonly row: MessageRow;
  readonly children: ReactNode;
}) {
  const held = useHoldToReact(row);
  return (
    <Pressable
      {...held?.hold}
      onPress={held?.onKey}
      disabled={held === null}
      accessibilityHint={held === null ? undefined : say("react.hint")}
      style={styles.held}
      testID="message-hold"
    >
      {children}
    </Pressable>
  );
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
  pickMember,
}: MessageBrickProps) {
  const { text: onGround } = useGround();
  const { isOwn, name, figure, state } = row;
  // The reader's line falls when they send it, and not again when the server has it.
  const isComing = isNew && (!isOwn || state !== null);
  const way = isOwn ? "rise" : "fall";
  const arrives = useGliding(["opacity"], MOTION_MS.fade);
  const pair = pairOf(figure, isOwn);
  const speaker = { name, figure, isReader: isOwn };
  const pressTile = isOwn
    ? undefined
    : () => {
        pickMember(row.sender);
      };
  if (row.voicePhase !== null) {
    return (
      <MessageRun
        speaker={speaker}
        pressTile={pressTile}
        isHead={isHead}
        isWide
        isNew={isNew}
        testID="message-row"
      >
        <Move way={way} isNew={isNew}>
          <VoiceBrick
            row={row}
            pair={pair}
            playVoice={playVoice}
            seekVoice={seekVoice}
            voicePositionMs={voicePositionMs}
          />
        </Move>
        <ReactionChips messageId={row.key} isOwn={isOwn} />
      </MessageRun>
    );
  }
  const isFailed = state === "notDelivered" || state === "refused";
  return (
    <MessageRun
      speaker={speaker}
      pressTile={pressTile}
      isHead={isHead}
      isNew={isComing}
      testID="message-row"
    >
      <Held row={row}>
        <Move
          way={way}
          isNew={isComing}
          style={[
            styles.brick,
            isOwn && isHead ? styles.ownHead : null,
            isFailed
              ? [styles.failed, { borderColor: onGround }]
              : { backgroundColor: pair.face },
          ]}
        >
          <Animated.View
            style={[
              state === "pending" ? styles.onItsWay : styles.here,
              arrives,
            ]}
          >
            {isHead && !isOwn ? (
              <BrickText role="sender" color={pair.deep} testID="sender">
                {name}
              </BrickText>
            ) : null}
            <BrickText
              role="message"
              color={isFailed ? onGround : BRICK_FIXED.ink}
              lines={state === "refused" ? MESSAGE_ROW.refusedLines : undefined}
              isSelectable={state !== null}
              testID="message-text"
            >
              {row.text}
            </BrickText>
          </Animated.View>
        </Move>
      </Held>
      <ReactionChips messageId={row.key} isOwn={isOwn} />
      <Standing row={row} tryAgain={tryAgain} />
    </MessageRun>
  );
}

/** One message, drawn again only when it changes. */
export const MessageBrick = memo(MessageBrickView);
