/**
 * What the page tells the reader beside the conversation: the strip when the
 * app is not simply fine, the card of a change of room or name, what came of
 * a voice note, and the strip to messages below. Each takes its own place
 * between the bars, so none covers a message.
 */

import type { Pulse } from "@proximity/shared/protocol";
import { use, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { pulseSentence } from "../../lib/pulse";
import type { ChangeCardPart } from "../../lib/roomChange";
import type { LifeNotice } from "../../lib/roomLife";
import type { RoomPageActions, VoicePart } from "../../lib/roomPage";
import type { Standing } from "../../lib/standing";
import { TILE, NOTICES } from "../../theme/parts/brick";
import { BRICK_FIXED, BRICK_PEOPLE, PRESS_MIN } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { LifeContext } from "./lifeContext";
import { Move } from "./Move";
import { PersonTile } from "./PersonTile";
import { PixelIcon, type SignName } from "./PixelIcon";
import { useGround } from "./useGround";

const styles = StyleSheet.create({
  strip: {
    flexDirection: "row",
    alignItems: "center",
    gap: NOTICES.stripGap,
    paddingHorizontal: NOTICES.stripPadX,
    paddingTop: NOTICES.stripPadTop,
    paddingBottom: NOTICES.stripPadBottom,
  },
  words: { flex: 1, gap: NOTICES.wordsGap },
  loud: { backgroundColor: BRICK_PEOPLE[1].face },
  quiet: { backgroundColor: BRICK_FIXED.quietKey },
  around: {
    paddingHorizontal: NOTICES.aroundPadX,
    paddingBottom: NOTICES.aroundPadBottom,
  },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: NOTICES.cardGap,
    padding: NOTICES.cardPad,
    paddingRight: NOTICES.cardPadRight,
  },
  cardWords: {
    flex: 1,
    minHeight: TILE.message,
    justifyContent: "center",
    gap: NOTICES.cardWordsGap,
    paddingRight: NOTICES.cardWordsPadRight,
  },
  wave: { alignItems: "flex-start", paddingTop: NOTICES.waveKeyTop },
  close: {
    width: PRESS_MIN,
    height: NOTICES.closeHeight,
    alignItems: "center",
    justifyContent: "center",
  },
});

/** Props of `StandingStrip`. */
export interface StandingStripProps {
  readonly strip: Standing;
  readonly actions: RoomPageActions;
}

/** The strip under the top bar while the app is not simply fine. */
export function StandingStrip({
  strip: { tone, sentence, report, action },
  actions,
}: StandingStripProps) {
  const isQuiet = tone === "quiet";
  const colour = isQuiet ? BRICK_FIXED.white : BRICK_FIXED.ink;
  return (
    <View accessibilityLiveRegion="polite">
      <Move
        way="fall"
        style={[styles.strip, isQuiet ? styles.quiet : styles.loud]}
        testID="standing-strip"
      >
        <View style={styles.words}>
          <BrickText role="strong" color={colour}>
            {say(sentence)}
          </BrickText>
          {report === null ? null : (
            <BrickText role="body" color={colour}>
              {say(report)}
            </BrickText>
          )}
        </View>
        {action === null ? null : (
          <BrickKey
            look="white"
            size="small"
            word={say("strip.useHere")}
            onPress={actions.connectHere}
            testID="strip-key"
          />
        )}
      </Move>
    </View>
  );
}

/** A card over the message box, with a key that closes it when it can be closed. */
function Card({
  sign,
  close,
  children,
  testID,
  closeID,
}: {
  readonly sign: ReactNode;
  readonly close: (() => void) | null;
  readonly children: ReactNode;
  readonly testID: string;
  readonly closeID: string;
}) {
  const { ground } = useGround();
  return (
    <View
      style={[styles.around, { backgroundColor: ground }]}
      accessibilityLiveRegion="polite"
      testID={testID}
    >
      <Move
        way="rise"
        style={[styles.card, { backgroundColor: useGround().bar }]}
      >
        {sign}
        <View style={styles.cardWords}>{children}</View>
        {close === null ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={say("sheet.close")}
            onPress={close}
            hitSlop={10}
            style={styles.close}
            testID={closeID}
          >
            <PixelIcon name="close" height={16} color={BRICK_FIXED.white} />
          </Pressable>
        )}
      </Move>
    </View>
  );
}

/** The card's first sentence. */
function sentenceOf(card: ChangeCardPart): string {
  switch (card.sentence) {
    case "change.joined":
      return say(card.sentence, { others: card.others });
    case "change.renamed":
      return say(card.sentence, { nickname: card.now.name });
    case "change.moved":
    case "change.alone":
      return say(card.sentence);
  }
}

/** Whether the card stands after coming into a room, and so says how lively it is and has the key to wave. */
export function hasWaveKey(card: ChangeCardPart | null): boolean {
  return (
    card?.sentence === "change.joined" || card?.sentence === "change.moved"
  );
}

function pulseWords(pulse: Pulse, roomAgeMs: number): string {
  const sentence = pulseSentence(pulse, roomAgeMs);
  return sentence === "pulse.new" ? say(sentence) : say(sentence, pulse);
}

/** Props of `ChangeCard`. */
export interface ChangeCardProps {
  readonly card: ChangeCardPart;
  /** The reader's figure in the room now. */
  readonly figure: number;
  /** How long the room has stood; `null` once the reader has seen a message in it, which says more than a count. */
  readonly quietForMs: number | null;
  readonly actions: RoomPageActions;
}

/** The card of a change the reader did not make: another room, another name, or nobody left. */
export function ChangeCard({
  card,
  figure,
  quietForMs,
  actions,
}: ChangeCardProps) {
  const {
    life: { pulse, canWave, wave },
  } = use(LifeContext);
  const isArriving = hasWaveKey(card);
  return (
    <Card
      sign={<PersonTile figure={figure} isReader size={TILE.message} />}
      close={card.isClosable ? actions.closeCard : null}
      testID="change-card"
      closeID="close-card"
    >
      <BrickText role="body" color={BRICK_FIXED.white} testID="change-text">
        {sentenceOf(card)}
      </BrickText>
      {card.sentence === "change.moved" ? (
        <BrickText role="strong" color={BRICK_FIXED.white}>
          {say("change.newName", { nickname: card.now.name })}
        </BrickText>
      ) : null}
      {isArriving && pulse !== null && quietForMs !== null ? (
        <BrickText role="body" color={BRICK_FIXED.onInkSoft} testID="pulse">
          {pulseWords(pulse, quietForMs)}
        </BrickText>
      ) : null}
      {isArriving && canWave ? (
        <View style={styles.wave}>
          <BrickKey
            look="go"
            size="small"
            word={say("wave.do")}
            sign="wave"
            onPress={wave}
            testID="card-wave"
          />
        </View>
      ) : null}
    </Card>
  );
}

/** What each kind of notice of `LifeCard` is headed by. */
const LIFE_SIGNS = {
  reaction: "heart",
  wave: "wave",
  light: "light",
} as const satisfies Readonly<Record<string, SignName>>;

/** Why a reaction, a wave or a light did not go through. */
export function LifeCard({
  notice,
  close,
}: {
  readonly notice: LifeNotice;
  readonly close: () => void;
}) {
  const kind = notice.split(".")[0] as keyof typeof LIFE_SIGNS;
  return (
    <Card
      sign={
        <PixelIcon
          name={LIFE_SIGNS[kind]}
          height={26}
          color={BRICK_PEOPLE[1].face}
        />
      }
      close={close}
      testID="life-notice"
      closeID="life-notice-close"
    >
      <BrickText role="body" color={BRICK_FIXED.white}>
        {say(notice)}
      </BrickText>
    </Card>
  );
}

/** Props of `VoiceCard`. */
export interface VoiceCardProps {
  readonly notice: NonNullable<VoicePart["notice"]>;
  readonly actions: RoomPageActions;
}

/** What came of a voice note that was not simply sent or played. */
export function VoiceCard({ notice, actions }: VoiceCardProps) {
  return (
    <Card
      sign={<PixelIcon name="mic" height={26} color={BRICK_PEOPLE[1].face} />}
      close={actions.closeVoiceNotice}
      testID="voice-notice"
      closeID="voice-notice-close"
    >
      <BrickText role="body" color={BRICK_FIXED.white}>
        {notice.code === "limit"
          ? say("voice.notice.limit", notice)
          : say(`voice.notice.${notice.code}`)}
      </BrickText>
    </Card>
  );
}

/** The strip over the message box that goes down to what the reader has not seen. */
export function NewBelow({
  count,
  actions,
}: {
  readonly count: number;
  readonly actions: RoomPageActions;
}) {
  return (
    <Move way="rise">
      <BrickKey
        look="go"
        size="small"
        isFlat
        word={say("transcript.newBelow", { count })}
        sign="down"
        onPress={actions.goToNewest}
        testID="new-messages"
      />
    </Move>
  );
}
