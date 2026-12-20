/** The message a page is about, at its head, with whose it is. Its text can be selected here, since holding it in the conversation reacts to it. */

import { ScrollView, StyleSheet, View } from "react-native";
import type { MessageRow } from "../../lib/transcriptRows";
import { BRICK_PAGE, REACT_PAGE } from "../../theme/parts/brick";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";

const styles = StyleSheet.create({
  quote: {
    flexGrow: 0,
    maxHeight: REACT_PAGE.quoteMaxHeight,
    marginBottom: REACT_PAGE.quoteGapBelow,
  },
  words: {
    paddingHorizontal: BRICK_PAGE.wideSide,
    gap: REACT_PAGE.quoteGap,
  },
});

/** Whose message it is and what it says, rolling when it is long. */
export function MessageQuote({ row }: { readonly row: MessageRow }) {
  return (
    <ScrollView style={styles.quote}>
      <View style={styles.words} testID="message-quote">
        <BrickText role="sender" color={BRICK_FIXED.onInkSoft}>
          {say("chat.member", {
            nickname: row.name,
            isReader: row.isOwn,
            isAway: false,
          })}
        </BrickText>
        <BrickText role="message" color={BRICK_FIXED.white} isSelectable>
          {row.voiceMs === null
            ? row.text
            : say("reactions.voice", { durationMs: row.voiceMs })}
        </BrickText>
      </View>
    </ScrollView>
  );
}
