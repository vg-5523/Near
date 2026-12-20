/**
 * The page of who reacted to a message (`docs/specs/015-reactions.md`, rule
 * 6), the reaction that was held first. Pressing somebody opens the band to
 * silence them, which takes their reactions off every message; the reader's
 * own has a key to take it back.
 */

import { use } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { emojiName } from "../../lib/emoji";
import { memberCue } from "../../lib/memberCue";
import type { SeenNicknames } from "../../lib/memberList";
import type { MembersSheetPart, RoomPageActions } from "../../lib/roomPage";
import type { MessageRow } from "../../lib/transcriptRows";
import {
  BRICK_PAGE,
  JOINT,
  REACTIONS_PAGE,
  TILE,
} from "../../theme/parts/brick";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { EmojiText } from "./EmojiText";
import { FullPage } from "./FullPage";
import { LifeContext } from "./lifeContext";
import { MessageQuote } from "./MessageQuote";
import { PersonTile } from "./PersonTile";
import { PickedMemberBand } from "./PickedMemberBand";

/** Props of `ReactionsPage`. */
export interface ReactionsPageProps {
  readonly row: MessageRow;
  /** The reaction that was held, shown first. */
  readonly held: string | null;
  readonly members: MembersSheetPart;
  /** The names of those who have left. */
  readonly seen: SeenNicknames;
  readonly roomId: string;
  readonly actions: RoomPageActions;
  readonly bottomInset: number;
}

const styles = StyleSheet.create({
  roll: { flex: 1 },
  content: { paddingBottom: REACTIONS_PAGE.contentPadBottom },
  note: { paddingHorizontal: BRICK_PAGE.wideSide },
  group: {
    flexDirection: "row",
    alignItems: "center",
    gap: REACTIONS_PAGE.groupGap,
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingTop: REACTIONS_PAGE.groupPadTop,
    paddingBottom: REACTIONS_PAGE.groupPadBottom,
  },
  people: { gap: JOINT },
  person: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: BRICK_FIXED.quietKey,
  },
  name: {
    flex: 1,
    paddingLeft: REACTIONS_PAGE.personPadLeft,
    paddingRight: REACTIONS_PAGE.personPadRight,
    paddingVertical: REACTIONS_PAGE.personPadY,
  },
  key: { paddingRight: REACTIONS_PAGE.keyPadRight },
});

function Person({
  memberKey,
  takeBack,
  page: { members, seen, roomId, actions },
}: {
  readonly memberKey: string;
  readonly takeBack: () => void;
  readonly page: ReactionsPageProps;
}) {
  const member = members.members.find((each) => each.memberKey === memberKey);
  const isReader = member?.isReader === true;
  const words =
    member === undefined
      ? (seen.byKey.get(memberKey) ?? say("reactions.left"))
      : say("chat.member", member);
  return (
    <Pressable
      accessibilityRole={
        member === undefined || isReader ? undefined : "button"
      }
      disabled={member === undefined || isReader}
      onPress={() => {
        actions.pickMember(memberKey);
      }}
      style={styles.person}
      testID="reactor"
    >
      <PersonTile
        figure={member?.figure ?? memberCue(roomId, memberKey)}
        isReader={isReader}
        isAway={member?.isAway !== false}
        size={TILE.message}
      />
      <View style={styles.name}>
        <BrickText role="strong" color={BRICK_FIXED.white}>
          {words}
        </BrickText>
      </View>
      {isReader ? (
        <View style={styles.key}>
          <BrickKey
            look="white"
            size="small"
            word={say("react.takeBack")}
            onPress={takeBack}
            testID="reaction-take-back"
          />
        </View>
      ) : null}
    </Pressable>
  );
}

/** The page of who reacted to `row`. */
export function ReactionsPage(props: ReactionsPageProps) {
  const { row, held, members, actions, bottomInset } = props;
  const {
    life: { reactions, react },
  } = use(LifeContext);
  const all = reactions.get(row.key) ?? [];
  const heldFirst = [
    ...all.filter(({ emoji }) => emoji === held),
    ...all.filter(({ emoji }) => emoji !== held),
  ];
  return (
    <FullPage
      title={say("reactions.title")}
      close={actions.closeSheet}
      bottomInset={bottomInset}
    >
      <MessageQuote row={row} />
      <ScrollView
        style={styles.roll}
        contentContainerStyle={styles.content}
        testID="reactions"
      >
        <View style={styles.note}>
          <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
            {say(all.length === 0 ? "reactions.nobody" : "silence.hint")}
          </BrickText>
        </View>
        {heldFirst.map(({ emoji, memberKeys }) => (
          <View key={emoji}>
            <View
              style={styles.group}
              accessible
              accessibilityLabel={`${emojiName(emoji)}, ${String(memberKeys.length)}`}
            >
              <EmojiText size={REACTIONS_PAGE.groupSize}>{emoji}</EmojiText>
              <BrickText role="count" color={BRICK_FIXED.white}>
                {String(memberKeys.length)}
              </BrickText>
            </View>
            <View style={styles.people}>
              {memberKeys.map((memberKey) => (
                <Person
                  key={memberKey}
                  memberKey={memberKey}
                  takeBack={() => {
                    react(row.key, emoji);
                  }}
                  page={props}
                />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
      {members.picked === null ? null : (
        <PickedMemberBand member={members.picked} actions={actions} />
      )}
    </FullPage>
  );
}
