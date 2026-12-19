/**
 * The bar at the top of a room: the room's wall, a brick for each person in
 * it, how many are here and how old it is, always in view; and, only when
 * there is something in the polls for the reader, the key to them.
 *
 * Pressing the wall opens the members page. A long press on it opens the
 * debug screen.
 */

import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { pairOf } from "../../lib/personLook";
import type { PollCall } from "../../lib/pollBook";
import type {
  MemberEntry,
  RoomPageActions,
  TopBarPart,
} from "../../lib/roomPage";
import { WALLS, ROOM_BAR } from "../../theme/parts/brick";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { useGround } from "./useGround";

/** The most people the wall has a brick for. */
const WALL_HOLDS = 300;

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
  const people = members.slice(0, WALL_HOLDS);
  const form = WALLS.find(({ most }) => people.length <= most) ?? WALLS[2];
  const { high, brick, gap } = form;
  const pitch = brick + gap;
  const columns = Math.ceil(people.length / high);
  return (
    <View
      style={{ width: columns * pitch - gap, height: high * pitch - gap }}
      aria-hidden
      testID="wall"
    >
      {people.map(({ memberKey, figure, isReader, isAway }, i) => (
        <View
          key={memberKey}
          style={[
            styles.brick,
            {
              left: Math.floor(i / high) * pitch,
              top: (i % high) * pitch,
              width: brick,
              height: brick,
            },
            isAway
              ? styles.away
              : { backgroundColor: pairOf(figure, isReader).face },
          ]}
        />
      ))}
    </View>
  );
});

/** Props of `RoomBar`. */
export interface RoomBarProps {
  readonly bar: TopBarPart;
  readonly members: readonly MemberEntry[];
  /** What the Polls key is for; `null` for no key. */
  readonly call: PollCall | null;
  readonly actions: RoomPageActions;
}

/** The bar at the top of a room. */
export function RoomBar({ bar, members, call, actions }: RoomBarProps) {
  const { hereCount, awayCount } = bar.membersKey;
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
        accessibilityLabel={say("room.who", { hereCount, awayCount })}
        onPress={() => {
          actions.openSheet("members");
        }}
        onLongPress={actions.openDebug}
        style={styles.room}
        testID="members-key"
      >
        <Wall members={members} />
        <View style={styles.facts}>
          <BrickText role="count" color={BRICK_FIXED.white} lines={1}>
            {say("room.here", { count: hereCount })}
          </BrickText>
          <BrickText
            role="facts"
            color={BRICK_FIXED.onInkSoft}
            testID="room-age"
          >
            {say("room.facts", { ageMs: bar.ageMs, awayCount })}
          </BrickText>
        </View>
      </Pressable>
      {call === null ? null : (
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
      )}
    </View>
  );
}
