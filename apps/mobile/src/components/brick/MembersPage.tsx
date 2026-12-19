/**
 * Everyone in the room, a brick each in their own colour, the reader first
 * and whoever is away hollow. Past `MEMBERS_WALL.most` people the bricks are
 * low and two across.
 */

import { memo } from "react";
import {
  FlatList,
  StyleSheet,
  View,
  type ListRenderItemInfo,
} from "react-native";
import { pairOf } from "../../lib/personLook";
import type {
  MemberEntry,
  MembersSheetPart,
  RoomPageActions,
} from "../../lib/roomPage";
import {
  BRICK_PAGE,
  JOINT,
  MEMBERS_WALL,
  MEMBERS_PAGE,
} from "../../theme/parts/brick";
import {
  MEMBERS_FALLING,
  MOTION_EVERY_MS,
  MOTION_MS,
} from "../../theme/parts/motion";
import { useTheme } from "../../theme/ThemeProvider";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { FullPage } from "./FullPage";
import { Move } from "./Move";
import { PersonTile } from "./PersonTile";

/** Props of `MembersPage`. */
export interface MembersPageProps {
  readonly members: MembersSheetPart;
  readonly actions: RoomPageActions;
  readonly bottomInset: number;
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { gap: JOINT, paddingBottom: MEMBERS_PAGE.contentPadBottom },
  row: { gap: JOINT },
  note: {
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingBottom: MEMBERS_PAGE.notePadBottom,
  },
  member: { flex: 1 },
  low: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: MEMBERS_PAGE.lowMinHeight,
  },
  away: {
    borderWidth: MEMBERS_PAGE.awayBorder,
    borderColor: BRICK_FIXED.onInkLine,
  },
  name: {
    paddingLeft: MEMBERS_PAGE.namePadLeft,
    paddingRight: MEMBERS_PAGE.namePadRight,
    paddingTop: MEMBERS_PAGE.namePadTop,
    paddingBottom: MEMBERS_PAGE.namePadBottom,
  },
  lowName: {
    flex: 1,
    paddingLeft: MEMBERS_PAGE.lowNamePadLeft,
    paddingRight: MEMBERS_PAGE.lowNamePadRight,
    paddingTop: MEMBERS_PAGE.lowNamePadTop,
  },
});

/** One member's brick; an empty place to fill a row with no member. */
const Member = memo(function Member({
  member,
  isLow,
  index,
}: {
  readonly member: MemberEntry | null;
  readonly isLow: boolean;
  /** Where they are in the list. */
  readonly index: number;
}) {
  if (member === null) {
    return <View style={styles.member} />;
  }
  const { nickname, figure, isReader, isAway } = member;
  return (
    <Move
      way="rise"
      isNew={index < MEMBERS_FALLING}
      delayMs={MOTION_MS.pageIn / 2 + index * MOTION_EVERY_MS.member}
      style={[
        styles.member,
        isLow ? styles.low : null,
        isAway
          ? styles.away
          : { backgroundColor: pairOf(figure, isReader).face },
      ]}
      testID="member-row"
    >
      <PersonTile
        figure={figure}
        isReader={isReader}
        isAway={isAway}
        size={isLow ? 46 : 96}
        figureSize={isLow ? 28 : 54}
        isWide={!isLow}
      />
      <View style={isLow ? styles.lowName : styles.name}>
        <BrickText
          role={isLow ? "keySmall" : "member"}
          color={isAway ? BRICK_FIXED.onInkSoft : BRICK_FIXED.ink}
          testID="member-name"
        >
          {say("chat.member", { nickname, isReader, isAway })}
        </BrickText>
      </View>
    </Move>
  );
});

/** Everyone in the room. */
export function MembersPage({
  members: { count, reachM, members },
  actions,
  bottomInset,
}: MembersPageProps) {
  const isLow = members.length > MEMBERS_WALL.most;
  const { fontScale } = useTheme();
  const across =
    (isLow ? MEMBERS_WALL.acrossMany : MEMBERS_WALL.across) -
    (fontScale >= MEMBERS_WALL.largeText ? 1 : 0);
  const empty = (across - (members.length % across)) % across;
  const places: readonly (MemberEntry | null)[] = [
    ...members,
    ...Array.from({ length: empty }, () => null),
  ];
  return (
    <FullPage
      title={say("room.members", { count })}
      close={actions.closeSheet}
      bottomInset={bottomInset}
    >
      <FlatList
        key={across}
        style={styles.list}
        contentContainerStyle={styles.content}
        columnWrapperStyle={across > 1 ? styles.row : undefined}
        numColumns={across}
        data={places}
        renderItem={({
          item,
          index,
        }: ListRenderItemInfo<MemberEntry | null>) => (
          <Member member={item} isLow={isLow} index={index} />
        )}
        keyExtractor={(member, i) => member?.memberKey ?? `empty:${String(i)}`}
        ListHeaderComponent={
          reachM === null ? undefined : (
            <View style={styles.note}>
              <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
                {say("room.reach", { reachM })}
              </BrickText>
            </View>
          )
        }
        testID="members-list"
      />
    </FullPage>
  );
}
