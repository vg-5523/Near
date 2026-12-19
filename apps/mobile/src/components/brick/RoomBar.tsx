/**
 * The bar at the top of a room: the room's wall, a brick for each person in
 * it, where there is space for one beside the call sign; the call sign and how
 * many are here, always in view; how old the room is, when no more than one
 * key stands beside it; the key to a shout, where the server takes them; and,
 * only when there is something in the polls for the reader, the key to them.
 *
 * Pressing the wall opens the members page. A long press on it opens the
 * debug screen.
 */

import { memo, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated from "react-native-reanimated";
import { pairOf } from "../../lib/personLook";
import type { PollCall } from "../../lib/pollBook";
import type {
  MemberEntry,
  RoomPageActions,
  TopBarPart,
} from "../../lib/roomPage";
import { ROOM_BAR } from "../../theme/parts/brick";
import { MOTION_MS, WALL_MOVING } from "../../theme/parts/motion";
import { BRICK_FIXED } from "../../theme/tokens";
import { useTheme } from "../../theme/ThemeProvider";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { Move, useGliding } from "./Move";
import { hasWallSpace, wallForm } from "./roomWall";
import { useGround } from "./useGround";

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: ROOM_BAR.barGap,
    paddingTop: ROOM_BAR.barPadTop,
    paddingBottom: ROOM_BAR.barPadBottom,
    paddingHorizontal: ROOM_BAR.barPadX,
  },
  room: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: ROOM_BAR.roomGap,
    minHeight: ROOM_BAR.roomMinHeight,
  },
  facts: { flexShrink: 1 },
  brick: { position: "absolute" },
  away: {
    borderWidth: ROOM_BAR.awayBorder,
    borderColor: BRICK_FIXED.whiteKeyEdge,
  },
});

/** The room's wall: a brick for each person, the reader's yellow, one who is away hollow. */
export const Wall = memo(function Wall({
  members,
}: {
  readonly members: readonly MemberEntry[];
}) {
  const form = wallForm(members.length);
  const { high, brick, pitch, width, height } = form;
  const people = members.slice(0, form.people);
  const [atFirst] = useState(
    () => new Set(members.map(({ memberKey }) => memberKey)),
  );
  const makesWay = useGliding(["left", "top"], MOTION_MS.slide);
  return (
    <View style={{ width, height }} aria-hidden testID="wall">
      {people.map(({ memberKey, figure, isReader, isAway }, i) => {
        const place = {
          left: Math.floor(i / high) * pitch,
          top: (i % high) * pitch,
        };
        const look = [
          { width: brick, height: brick },
          isAway
            ? styles.away
            : { backgroundColor: pairOf(figure, isReader).face },
        ];
        return people.length > WALL_MOVING ? (
          <View key={memberKey} style={[styles.brick, place, look]} />
        ) : (
          <Animated.View
            key={memberKey}
            style={[styles.brick, place, makesWay]}
          >
            <Move way="fall" isNew={!atFirst.has(memberKey)} style={look} />
          </Animated.View>
        );
      })}
    </View>
  );
});

/** Props of `RoomBar`. */
export interface RoomBarProps {
  readonly bar: TopBarPart;
  readonly members: readonly MemberEntry[];
  /** What the Polls key is for; `null` for no key. */
  readonly call: PollCall | null;
  /** Whether the key to a shout stands. */
  readonly canShout: boolean;
  readonly actions: RoomPageActions;
}

/** The bar at the top of a room. */
export function RoomBar({
  bar: { roomName, ageMs, membersKey },
  members,
  call,
  canShout,
  actions,
}: RoomBarProps) {
  const { hereCount, awayCount } = membersKey;
  const hasTwoKeys = call !== null && canShout;
  const windowWidth = useWindowDimensions().width;
  const { fontScale } = useTheme();
  const hasWall = hasWallSpace({
    count: members.length,
    windowWidth,
    fontScale,
    hasPollsKey: call !== null,
    hasShoutKey: canShout,
  });
  const openPolls = () => {
    actions.openSheet("polls");
  };
  return (
    <View
      style={[styles.bar, { backgroundColor: useGround().bar }]}
      testID="top-bar"
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={say("room.who", {
          callSign: roomName,
          hereCount,
          awayCount,
        })}
        onPress={() => {
          actions.openSheet("members");
        }}
        onLongPress={actions.openDebug}
        style={styles.room}
        testID="members-key"
      >
        {hasWall ? <Wall members={members} /> : null}
        <View style={styles.facts}>
          <BrickText
            role="count"
            color={BRICK_FIXED.white}
            lines={1}
            testID="room-name"
          >
            {roomName ?? say("room.here", { count: hereCount })}
          </BrickText>
          <BrickText
            role="facts"
            color={BRICK_FIXED.onInkSoft}
            testID="room-age"
          >
            {say("room.facts", {
              hereCount: roomName === null ? null : hereCount,
              ageMs: hasTwoKeys ? null : ageMs,
              awayCount,
            })}
          </BrickText>
        </View>
      </Pressable>
      {call === null ? null : (
        <Move key={call.kind === "vote" ? call.count : call.kind} way="drop">
          <BrickKey
            look="go"
            word={say(call.kind === "vote" ? "polls.key" : "polls.results")}
            count={call.kind === "vote" ? call.count : null}
            label={
              call.kind === "vote"
                ? say("polls.call", { count: call.count })
                : undefined
            }
            onPress={openPolls}
            testID="polls-call"
          />
        </Move>
      )}
      {canShout ? (
        <BrickKey
          look="quiet"
          sign="shout"
          label={say("shout.open")}
          onPress={() => {
            actions.openSheet("shout");
          }}
          testID="shout-key"
        />
      ) : null}
    </View>
  );
}
