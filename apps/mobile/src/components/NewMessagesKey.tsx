/**
 * The key over the conversation's foot that says how many messages arrived
 * below while the reader reads older ones, and goes to the newest when
 * pressed.
 *
 * It is the primary press of the mockup (`.e-below`): a block of ink with its
 * one turned corner, the words in paper and an arrow pointing down beside
 * them. It is as wide as what it holds, never lower than `PRESS_MIN`, and
 * its words wrap inside it at a large text. The page places it in the stack
 * over the foot only while there is a count to say, so it is drawn with one.
 *
 * Delegates: its words to the wording module, going to the newest to the
 * page.
 */

import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import type { OverlayPart, RoomPageActions } from "../lib/roomPage";
import { NEW_MESSAGES_KEY } from "../theme/parts/readingOlder";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { PRESS_MIN, TURN, TYPE, pressedOpacity } from "../theme/tokens";
import { say } from "../wording";

/** Props of `NewMessagesKey`. */
export interface NewMessagesKeyProps {
  readonly newBelow: NonNullable<OverlayPart["newBelow"]>;
  readonly actions: RoomPageActions;
}

const useStyles = themedStyles((theme) => ({
  key: {
    flexDirection: "row",
    alignItems: "center",
    gap: NEW_MESSAGES_KEY.gap,
    minHeight: PRESS_MIN,
    minWidth: PRESS_MIN,
    paddingHorizontal: NEW_MESSAGES_KEY.padX,
    backgroundColor: theme.palette.ink,
    borderBottomLeftRadius: TURN.block,
  },
  pressed: { opacity: pressedOpacity },
  words: {
    ...typeStyle(TYPE.newMessages, theme),
    color: theme.palette.paper,
    flexShrink: 1,
  },
  // A triangle drawn by borders: the top one paper, the sides the key's own
  // ink, so only the arrow shows.
  arrow: {
    width: 0,
    height: 0,
    borderTopWidth: NEW_MESSAGES_KEY.arrowHeight,
    borderLeftWidth: NEW_MESSAGES_KEY.arrowHalfWidth,
    borderRightWidth: NEW_MESSAGES_KEY.arrowHalfWidth,
    borderTopColor: theme.palette.paper,
    borderLeftColor: theme.palette.ink,
    borderRightColor: theme.palette.ink,
  },
}));

function NewMessagesKeyView({ newBelow, actions }: NewMessagesKeyProps) {
  const styles = useStyles();
  const words = say("transcript.newBelow", { count: newBelow });
  return (
    <Pressable
      style={({ pressed }) => [styles.key, pressed ? styles.pressed : null]}
      onPress={actions.goToNewest}
      accessibilityRole="button"
      accessibilityLabel={words}
      testID="new-messages"
    >
      <Text style={styles.words}>{words}</Text>
      <View style={styles.arrow} />
    </Pressable>
  );
}

/** The key to the newest messages, drawn again only when its count or the actions change. */
export const NewMessagesKey = memo(NewMessagesKeyView);
