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
 * the screen. Once the sender has left, it is shown under the last nickname
 * the app saw for them in this room, so a member who changed and then left is
 * still one name; a sender the app never saw in a room state is shown under
 * the nickname the message was delivered with. A conversation carried on
 * through a merge is one conversation under several room ids, so what was
 * seen carries on with it, and a line kept from the room merged out of shows
 * its sender's name as it is now, a sender renamed in the merge included.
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

/** `members` with the reader before everyone else, and the others in their own order. */
export function readerFirst<M extends { readonly isReader: boolean }>(
  members: readonly M[],
): readonly M[] {
  return [
    ...members.filter((member) => member.isReader),
    ...members.filter((member) => !member.isReader),
  ];
}

/** The reader's own nickname in `room`. Returns `null` when no member has the key `you`. */
export function readerNickname(room: Room, you: string): string | null {
  return (
    room.members.find((member) => member.memberKey === you)?.nickname ?? null
  );
}

/**
 * The nickname to show a delivered message under: the last one `seen` holds
 * for its sender when `seen` is of the message's conversation (its room, or a
 * room it was carried on from by a merge), which is the nickname now while
 * the sender is a member; otherwise the one it was delivered with.
 */
export function senderNickname(
  message: Pick<
    EventPayload<"message:delivered">,
    "roomId" | "memberKey" | "nickname"
  >,
  seen: SeenNicknames,
): string {
  if (!seen.roomIds.has(message.roomId)) {
    return message.nickname;
  }
  return seen.byKey.get(message.memberKey) ?? message.nickname;
}

/** The last nickname the app saw for each member key in one conversation. */
export interface SeenNicknames {
  /** The room the conversation is in now; `null` with no room. */
  readonly roomId: string | null;
  /** Every id this conversation has had while the app watched: `roomId`, and each room it was carried on from by a merge. Empty with no room. */
  readonly roomIds: ReadonlySet<string>;
  readonly byKey: ReadonlyMap<string, string>;
}

/** Nothing seen yet. */
export const NO_NICKNAMES_SEEN: SeenNicknames = {
  roomId: null,
  roomIds: new Set(),
  byKey: new Map(),
};

/**
 * What has been seen once `room` is the reader's room, which the reader was
 * merged into out of the rooms of `mergedFrom`: every member's nickname as it
 * is now, over what was seen before in the same conversation, so a member who
 * has left keeps the last one seen. The same conversation is the same room,
 * or one whose `mergedFrom` holds the room seen before. Any other room, or no
 * room, starts again.
 */
export function rememberNicknames(
  seen: SeenNicknames,
  room: Room | null,
  mergedFrom: readonly string[],
): SeenNicknames {
  if (room === null) {
    return seen.roomId === null ? seen : NO_NICKNAMES_SEEN;
  }
  const isSameConversation =
    seen.roomId !== null &&
    (seen.roomId === room.id || mergedFrom.includes(seen.roomId));
  const byKey = new Map(isSameConversation ? seen.byKey : []);
  for (const member of room.members) {
    byKey.set(member.memberKey, member.nickname);
  }
  const roomIds = new Set(isSameConversation ? seen.roomIds : []);
  roomIds.add(room.id);
  return { roomId: room.id, roomIds, byKey };
}
