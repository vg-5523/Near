/**
 * Everyone in the room, a brick each in their own colour, the reader first
 * and whoever is away hollow. Past `MEMBERS_WALL.most` people the bricks are
 * low and two across. Pressing anyone but the reader picks them, and a band
 * at the foot silences them or lets them be heard again; whoever is silenced
 * has a grey brick.
 */

import { MIN_LIT } from "@proximity/shared/protocol";
import { memo, use } from "react";
import {
  FlatList,
  Pressable,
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
import { LifeContext } from "./lifeContext";
import { LightBand } from "./LightBand";
import { Move } from "./Move";
import { PersonTile } from "./PersonTile";
import { PickedMemberBand } from "./PickedMemberBand";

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
    gap: MEMBERS_PAGE.noteGap,
  },
  member: { flex: 1 },
  brick: { flexGrow: 1 },
  silenced: { backgroundColor: BRICK_FIXED.quietKey },
  picked: {
    ...StyleSheet.absoluteFill,
    borderWidth: MEMBERS_PAGE.pickedBorder,
    borderColor: BRICK_FIXED.white,
  },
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
    paddingBottom: MEMBERS_PAGE.lowNamePadBottom,
  },
});

/** One member's brick; an empty place to fill a row with no member. */
const Member = memo(function Member({
  member,
  isLow,
  index,
  isPicked,
  pickMember,
}: {
  readonly member: MemberEntry | null;
  readonly isLow: boolean;
  readonly isPicked: boolean;
  readonly pickMember: RoomPageActions["pickMember"];
  /** Where they are in the list. */
  readonly index: number;
}) {
  if (member === null) {
    return <View style={styles.member} />;
  }
  const { memberKey, nickname, figure, isReader, isAway, isSilenced } = member;
  const isPlain = isAway || isSilenced;
  return (
    <Move
      way="rise"
      isNew={index < MEMBERS_FALLING}
      delayMs={MOTION_MS.pageIn / 2 + index * MOTION_EVERY_MS.member}
      style={styles.member}
      testID="member-row"
    >
      <Pressable
        accessibilityRole={isReader ? undefined : "button"}
        accessibilityState={{ selected: isPicked }}
        disabled={isReader}
        onPress={() => {
          pickMember(isPicked ? null : memberKey);
        }}
        style={[
          styles.brick,
          isLow ? styles.low : null,
          isSilenced
            ? styles.silenced
            : isAway
              ? styles.away
              : { backgroundColor: pairOf(figure, isReader).face },
        ]}
        testID="member-key"
      >
        <PersonTile
          figure={figure}
          isReader={isReader}
          isAway={isPlain}
          size={isLow ? 46 : 96}
          figureSize={isLow ? 28 : 54}
          isWide={!isLow}
        />
        <View style={isLow ? styles.lowName : styles.name}>
          <BrickText
            role={isLow ? "keySmall" : "member"}
            color={isPlain ? BRICK_FIXED.onInkSoft : BRICK_FIXED.ink}
            testID="member-name"
          >
            {say("chat.member", { nickname, isReader, isAway, isSilenced })}
          </BrickText>
        </View>
        {isPicked ? <View style={styles.picked} /> : null}
      </Pressable>
    </Move>
  );
});

/** Everyone in the room. */
export function MembersPage({
  members: { callSign, count, reachM, members, picked },
  actions,
  bottomInset,
}: MembersPageProps) {
  const {
    life: { light, askLight },
  } = use(LifeContext);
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
          <Member
            member={item}
            isLow={isLow}
            index={index}
            isPicked={item !== null && item.memberKey === picked?.memberKey}
            pickMember={actions.pickMember}
          />
        )}
        keyExtractor={(member, i) => member?.memberKey ?? `empty:${String(i)}`}
        ListHeaderComponent={
          <View style={styles.note}>
            <BrickText
              role="body"
              color={BRICK_FIXED.onInkSoft}
              testID="room-note"
            >
              {say("room.callSign", { callSign, reachM })}
            </BrickText>
            {members.length === 1 ? null : (
              <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
                {say("silence.hint")}
              </BrickText>
            )}
          </View>
        }
        testID="members-list"
      />
      {picked !== null ? (
        <PickedMemberBand member={picked} actions={actions} />
      ) : light === null || members.length < MIN_LIT ? null : (
        <LightBand
          light={light}
          ask={() => {
            askLight();
            actions.closeSheet();
          }}
        />
      )}
    </FullPage>
  );
}
