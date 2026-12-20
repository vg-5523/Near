/**
 * The reactions under a message (`docs/specs/015-reactions.md`, rules 4 and
 * 5): the three most used, each with how many, the reader's own in their
 * colour. Pressing one reacts with it too, or takes it back; holding one
 * opens the page of who reacted.
 */

import { use } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { emojiName } from "../../lib/emoji";
import { MOST_CHIPS } from "../../lib/reactions";
import { JOINT, REACTION_CHIPS } from "../../theme/parts/brick";
import { BRICK_FIXED, BRICK_YOU, pressedOpacity } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { EmojiText } from "./EmojiText";
import { LifeContext } from "./lifeContext";

/** Props of `ReactionChips`. */
export interface ReactionChipsProps {
  readonly messageId: string;
  readonly isOwn: boolean;
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: JOINT,
    paddingTop: JOINT,
    alignSelf: "flex-start",
  },
  own: { alignSelf: "flex-end" },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: REACTION_CHIPS.height,
    paddingHorizontal: REACTION_CHIPS.padX,
    gap: REACTION_CHIPS.gap,
    backgroundColor: BRICK_FIXED.white,
  },
  yours: { backgroundColor: BRICK_YOU.face },
  pressed: { opacity: pressedOpacity },
  count: { paddingTop: REACTION_CHIPS.countPadTop },
});

const SLOP = { top: REACTION_CHIPS.slop, bottom: REACTION_CHIPS.slop };

/** The chips under a message; nothing while nobody has reacted to it. */
export function ReactionChips({ messageId, isOwn }: ReactionChipsProps) {
  const {
    life: { reactions, you, react },
    openMessage,
  } = use(LifeContext);
  const shown = reactions.get(messageId)?.slice(0, MOST_CHIPS) ?? [];
  if (shown.length === 0) {
    return null;
  }
  return (
    <View
      style={[styles.chips, isOwn ? styles.own : null]}
      testID="reaction-chips"
    >
      {shown.map(({ emoji, memberKeys }) => {
        const isYours = you !== null && memberKeys.includes(you);
        const seeWho = () => {
          openMessage("reactions", messageId, emoji);
        };
        return (
          <Pressable
            key={emoji}
            accessibilityRole="button"
            accessibilityState={{ selected: isYours }}
            accessibilityLabel={say("reactions.key", {
              name: emojiName(emoji),
              count: memberKeys.length,
              isYours,
            })}
            accessibilityActions={[
              { name: "who", label: say("reactions.title") },
            ]}
            onAccessibilityAction={seeWho}
            onPress={() => {
              react(messageId, emoji);
            }}
            onLongPress={seeWho}
            hitSlop={SLOP}
            style={({ pressed }) => [
              styles.chip,
              isYours ? styles.yours : null,
              pressed ? styles.pressed : null,
            ]}
            testID="reaction-chip"
          >
            <EmojiText size={REACTION_CHIPS.emojiSize} isScaled>
              {emoji}
            </EmojiText>
            <View style={styles.count}>
              <BrickText role="keySmall" color={BRICK_FIXED.ink}>
                {String(memberKeys.length)}
              </BrickText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
