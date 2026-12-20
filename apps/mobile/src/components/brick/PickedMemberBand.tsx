/**
 * The band at the foot of the members page for the member the reader picked:
 * who they are, what silencing them does, and the key that silences them or
 * lets them be heard again.
 */

import { Pressable, StyleSheet, View } from "react-native";
import { pairOf } from "../../lib/personLook";
import type { PickedMember, RoomPageActions } from "../../lib/roomPage";
import { BRICK_PAGE, PICKED_BAND, TILE } from "../../theme/parts/brick";
import { BRICK_FIXED, PRESS_MIN } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { Move } from "./Move";
import { PersonTile } from "./PersonTile";
import { PixelIcon } from "./PixelIcon";

/** Props of `PickedMemberBand`. */
export interface PickedMemberBandProps {
  readonly member: PickedMember;
  readonly actions: RoomPageActions;
}

const styles = StyleSheet.create({
  band: {
    paddingLeft: BRICK_PAGE.wideSide,
    paddingTop: PICKED_BAND.padTop,
    paddingBottom: PICKED_BAND.padBottom,
    gap: PICKED_BAND.gap,
  },
  who: { flexDirection: "row", gap: PICKED_BAND.whoGap },
  words: {
    flex: 1,
    gap: PICKED_BAND.wordsGap,
    paddingTop: PICKED_BAND.wordsPadTop,
  },
  close: {
    width: PRESS_MIN,
    height: PRESS_MIN,
    alignItems: "center",
    justifyContent: "center",
  },
  key: { paddingRight: BRICK_PAGE.wideSide },
});

/** The band for the member picked. */
export function PickedMemberBand({ member, actions }: PickedMemberBandProps) {
  const { memberKey, nickname, figure, isSilenced, request, canAsk } = member;
  const colour = isSilenced ? BRICK_FIXED.white : BRICK_FIXED.ink;
  return (
    <Move
      key={memberKey}
      way="rise"
      style={[
        styles.band,
        {
          backgroundColor: isSilenced
            ? BRICK_FIXED.quietKey
            : pairOf(figure, false).face,
        },
      ]}
      testID="picked-member"
    >
      <View style={styles.who}>
        <PersonTile
          figure={figure}
          isReader={false}
          isAway={isSilenced}
          size={TILE.box}
        />
        <View style={styles.words} accessibilityLiveRegion="polite">
          <BrickText role="band" color={colour} testID="picked-name">
            {nickname}
          </BrickText>
          <BrickText role="body" color={colour} testID="picked-words">
            {say(
              request === "failed"
                ? "silence.failed"
                : isSilenced
                  ? "silence.isOn"
                  : "silence.note",
            )}
          </BrickText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={say("sheet.close")}
          onPress={() => {
            actions.pickMember(null);
          }}
          style={styles.close}
          testID="picked-close"
        >
          <PixelIcon name="close" height={14} color={colour} />
        </Pressable>
      </View>
      <View style={styles.key}>
        <BrickKey
          look={isSilenced ? "go" : "white"}
          word={say(isSilenced ? "silence.hear" : "silence.do")}
          isDisabled={!canAsk}
          onPress={() => {
            actions.silenceMember(memberKey, !isSilenced);
          }}
          testID="silence-key"
        />
      </View>
    </Move>
  );
}
