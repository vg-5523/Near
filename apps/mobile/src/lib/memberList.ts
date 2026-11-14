/**
 * The chat screen's member list: each member of the room as a chip, the
 * reader's own among them (`docs/specs/002-core-loop.md`, case 26).
 *
 * The reader is the member whose key the room state names as `you`, which the
 * server decides; a nickname cannot make a chip the reader's. The reader is
 * never shown as away on their own screen: a reply carries the last
 * calculation's liveness, which can be older than the report it answers.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { Room } from "@proximity/shared/protocol";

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
