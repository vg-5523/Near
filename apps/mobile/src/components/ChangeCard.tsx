/**
 * The card over the conversation's foot that tells a change of room
 * (`.e-card`, the script's `card`): the reader joined a room, moved to
 * another, took another name, or is the room's only member.
 *
 * A raised card outlined in ink with its bottom-right corner turned, the
 * room's line running on through its left part where it lies over the line;
 * the sentence beside it, and under the sentence what the change swapped: the
 * reader's figure and name in the room before, faint and struck, beside the
 * figure and name now. The card for another name has the reader's figure
 * before its sentence. Close stands at its right, as a secondary press, on
 * every card but the alone one, which stands while the reader is alone.
 *
 * It draws only the card: its place in the stack over the foot is the
 * stack's. It carries `change-card`, its sentence `change-text`, and Close
 * `close-card`.
 */

import { memo } from "react";
import { Text, View } from "react-native";
import type { ChangeCardPart, ChangePerson } from "../lib/roomChange";
import type { OverlayPart, RoomPageActions } from "../lib/roomPage";
import { CHANGE_CARD, SWAP } from "../theme/parts/change";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { STROKE, TURN, TYPE } from "../theme/tokens";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { Figure } from "./Figure";
import { LineSegment } from "./LineSegment";

/** Props of `ChangeCard`. */
export interface ChangeCardProps {
  readonly card: NonNullable<OverlayPart["card"]>;
  readonly actions: RoomPageActions;
}

const useStyles = themedStyles((theme) => ({
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: CHANGE_CARD.minHeight,
    paddingTop: CHANGE_CARD.padTop,
    paddingRight: CHANGE_CARD.padRight,
    paddingBottom: CHANGE_CARD.padBottom,
    backgroundColor: theme.palette.raised,
    borderWidth: STROKE.edge,
    borderColor: theme.palette.ink,
    borderBottomRightRadius: TURN.card,
  },
  line: {
    position: "absolute",
    left: CHANGE_CARD.lineLeft,
    top: 0,
    bottom: 0,
    width: STROKE.line,
  },
  who: {
    position: "absolute",
    left: CHANGE_CARD.whoLeft,
    top: CHANGE_CARD.whoTop,
  },
  body: {
    flex: 1,
    minWidth: 0,
    paddingLeft: CHANGE_CARD.bodyLeft,
    marginRight: CHANGE_CARD.bodyRight,
    gap: CHANGE_CARD.bodyGap,
  },
  quietBody: { paddingTop: CHANGE_CARD.quietBodyTop },
  text: { ...typeStyle(TYPE.card, theme), color: theme.palette.ink },
  textAfterWho: { paddingLeft: CHANGE_CARD.whoTextLeft },
  swap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: SWAP.gap,
  },
  swapPart: {
    flexDirection: "row",
    alignItems: "center",
    gap: SWAP.partGap,
    flexShrink: 1,
  },
  struck: {
    ...typeStyle(TYPE.struck, theme),
    color: theme.palette.grey,
    textDecorationLine: "line-through",
    textDecorationColor: theme.palette.grey,
    flexShrink: 1,
  },
  name: {
    ...typeStyle(TYPE.swapName, theme),
    color: theme.palette.ink,
    flexShrink: 1,
  },
  close: { alignSelf: "flex-start", marginTop: CHANGE_CARD.closeTop },
}));

type Styles = ReturnType<typeof useStyles>;

/** The card's sentence, with its values. */
function sentenceOf(card: ChangeCardPart): string {
  switch (card.sentence) {
    case "change.joined":
      return say(card.sentence, { others: card.others });
    case "change.moved":
      return say(card.sentence);
    case "change.renamed":
      return say(card.sentence, { nickname: card.now.name });
    case "change.alone":
      return say(card.sentence);
  }
}

/** The reader before, faint and struck, beside the reader now. */
function Swap({
  was,
  now,
  styles,
}: {
  readonly was: ChangePerson;
  readonly now: ChangePerson;
  readonly styles: Styles;
}) {
  return (
    <View
      style={styles.swap}
      accessible
      accessibilityLabel={say("change.newName", { nickname: now.name })}
      testID="change-swap"
    >
      <View style={styles.swapPart}>
        <Figure number={was.figure} size={14} isFaint />
        <Text style={styles.struck}>{was.name}</Text>
      </View>
      <View style={styles.swapPart}>
        <Figure number={now.figure} size={17} />
        <Text style={styles.name}>{now.name}</Text>
      </View>
    </View>
  );
}

function ChangeCardView({ card, actions }: ChangeCardProps) {
  const styles = useStyles();
  const isQuiet =
    card.sentence === "change.renamed" || card.sentence === "change.alone";
  return (
    <View style={styles.card} testID="change-card">
      <View style={styles.line} pointerEvents="none">
        <LineSegment kind="room" direction="upright" length="fill" />
      </View>
      {card.sentence === "change.renamed" ? (
        <View style={styles.who}>
          <Figure number={card.now.figure} size={17} />
        </View>
      ) : null}
      <View style={[styles.body, isQuiet ? styles.quietBody : null]}>
        <Text
          style={[
            styles.text,
            card.sentence === "change.renamed" ? styles.textAfterWho : null,
          ]}
          testID="change-text"
        >
          {sentenceOf(card)}
        </Text>
        {card.sentence === "change.moved" ? (
          <Swap was={card.was} now={card.now} styles={styles} />
        ) : null}
      </View>
      {card.isClosable ? (
        <View style={styles.close}>
          <AppButton
            label={say("change.close")}
            onPress={actions.closeCard}
            kind="secondary"
            testID="close-card"
          />
        </View>
      ) : null}
    </View>
  );
}

/** The card that tells a change of room, drawn again only when its part or the actions change. */
export const ChangeCard = memo(ChangeCardView);
