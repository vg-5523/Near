/**
 * The chat screen's members by name: each member of the room as a chip, the
 * reader's own among them (`docs/specs/002-core-loop.md`, case 26), the
 * reader's own nickname, and the name a message is shown under.
 *
 * The reader is the member whose key the room state names as `you`, which the
 * server decides; a nickname cannot make a chip the reader's. The reader is
 * never shown as away on their own screen: a reply carries the last
 * calculation's liveness, which can be older than the report it answers.
 *
 * A nickname is the server's, and a member can be given another while in the
 * room. A message is shown under its sender's nickname as it is now while the
 * sender is still a member, found by member key, so one member is one name on
 * the screen; once the sender has left, under the nickname it was delivered
 * with.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { EventPayload, Room } from "@proximity/shared/protocol";

/** One member of the room as the member list shows them. */
export interface MemberChip {
  readonly memberKey: string;
  readonly nickname: string;
  /** Whether this member is the reader. */
  readonly isReader: boolean;
  /** Whether to show this member as away. */
  readonly isAway: boolean;
}

/** The chips of `room`'s members, in the room's own order, read by the member whose key is `you`. */
export function memberChips(room: Room, you: string): readonly MemberChip[] {
  return room.members.map((member) => {
    const isReader = member.memberKey === you;
    return {
      memberKey: member.memberKey,
      nickname: member.nickname,
      isReader,
      isAway: !isReader && !member.isLive,
    };
  });
}

/** The reader's own nickname in `room`. Returns `null` when no member has the key `you`. */
export function readerNickname(room: Room, you: string): string | null {
  return (
    room.members.find((member) => member.memberKey === you)?.nickname ?? null
  );
}

/**
 * The nickname to show a delivered message under: its sender's as it is now
 * in `room` when `room` is the message's room and the sender is a member of it,
 * otherwise the one it was delivered with.
 */
export function senderNickname(
  message: Pick<
    EventPayload<"message:delivered">,
    "roomId" | "memberKey" | "nickname"
  >,
  room: Room | null,
): string {
  if (room === null || room.id !== message.roomId) {
    return message.nickname;
  }
  const sender = room.members.find(
    (member) => member.memberKey === message.memberKey,
  );
  return sender?.nickname ?? message.nickname;
}
