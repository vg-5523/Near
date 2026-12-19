/**
 * The page a shout is written on: the shout as the reader's own yellow brick,
 * how many characters it has left, who will hear it, and the key that sends
 * it, or how long until the next one may go.
 */

import { useState } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";
import { usePanelClock } from "../../hooks/useRoomPolls";
import type { RoomPageActions, ShoutPart } from "../../lib/roomPage";
import { oneLine, shoutStanding, type ShoutFault } from "../../lib/shouts";
import { BRICK_PAGE, SHOUT_PAGE } from "../../theme/parts/brick";
import { typeStyle } from "../../theme/theme";
import { useTheme } from "../../theme/ThemeProvider";
import { BRICK_FIXED, BRICK_TYPE, BRICK_YOU } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { FullPage } from "./FullPage";
import { PixelIcon } from "./PixelIcon";

/** Props of `ShoutPage`. */
export interface ShoutPageProps {
  readonly shout: ShoutPart;
  readonly actions: RoomPageActions;
  readonly bottomInset: number;
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: SHOUT_PAGE.contentPadTop },
  brick: {
    backgroundColor: BRICK_YOU.face,
    marginHorizontal: BRICK_PAGE.wideSide,
    paddingHorizontal: SHOUT_PAGE.brickPadX,
    paddingTop: SHOUT_PAGE.brickPadTop,
    paddingBottom: SHOUT_PAGE.brickPadBottom,
    gap: SHOUT_PAGE.brickGap,
  },
  field: {
    padding: SHOUT_PAGE.fieldPad,
    margin: 0,
    outlineWidth: 0,
    minHeight: SHOUT_PAGE.fieldMinHeight,
    color: BRICK_FIXED.ink,
    textAlignVertical: "top",
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SHOUT_PAGE.fieldPad,
  },
  words: {
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingTop: SHOUT_PAGE.wordsPadTop,
    gap: SHOUT_PAGE.wordsGap,
  },
  key: {
    paddingHorizontal: SHOUT_PAGE.keyPadX,
    paddingTop: SHOUT_PAGE.keyPadTop,
    paddingBottom: SHOUT_PAGE.keyPadBottom,
  },
});

/** The page a shout is written on. */
export function ShoutPage({
  shout: { state, canSend },
  actions,
  bottomInset,
}: ShoutPageProps) {
  const theme = useTheme();
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [fault, setFault] = useState<ShoutFault | null>(null);
  const { left, waitMs, canGo } = shoutStanding(state, text, usePanelClock());
  const send = () => {
    setIsSending(true);
    setFault(null);
    void actions.shout(text.trim()).then((why) => {
      setIsSending(false);
      setFault(why);
      if (why === null) {
        actions.closeSheet();
      }
    });
  };
  const standing = !canSend
    ? say("shout.offline")
    : fault !== null
      ? say(fault)
      : waitMs !== null
        ? say("shout.wait", { waitMs })
        : null;
  return (
    <FullPage
      title={say("shout.title")}
      close={actions.closeSheet}
      bottomInset={bottomInset}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brick}>
          <TextInput
            value={text}
            onChangeText={(written) => {
              setText(oneLine(written));
            }}
            multiline
            submitBehavior="blurAndSubmit"
            placeholder={say("shout.field")}
            placeholderTextColor={BRICK_YOU.deep}
            accessibilityLabel={say("shout.field")}
            autoCapitalize="sentences"
            style={[
              typeStyle(
                text.length > SHOUT_PAGE.fieldLargeMost
                  ? BRICK_TYPE.answer
                  : BRICK_TYPE.askQuestion,
                theme,
              ),
              styles.field,
            ]}
            testID="shout-field"
          />
          <View style={styles.foot}>
            <PixelIcon name="shout" height={20} color={BRICK_FIXED.ink} />
            <BrickText
              role="strong"
              color={BRICK_FIXED.ink}
              testID="shout-left"
            >
              {say("shout.left", { left })}
            </BrickText>
          </View>
        </View>
        <View style={styles.words}>
          <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
            {say("shout.note", {
              radiusM: state.radiusM,
              cooldownMs: state.cooldownMs,
            })}
          </BrickText>
          {standing === null ? null : (
            <View accessibilityLiveRegion="polite">
              <BrickText
                role="strong"
                color={BRICK_FIXED.white}
                testID="shout-standing"
              >
                {standing}
              </BrickText>
            </View>
          )}
        </View>
        <View style={styles.key}>
          <BrickKey
            look="go"
            size="large"
            word={say(isSending ? "shout.sending" : "shout.go")}
            isDisabled={!canGo || !canSend || isSending}
            onPress={send}
            testID="shout-send"
          />
        </View>
      </ScrollView>
    </FullPage>
  );
}
