/**
 * What the page remembers of who is together, so that it can hand the
 * calculation rooms the way the server does: each room's number and members.
 *
 * Each group of a result takes the number of the room it holds more than half
 * of (counting that room's members still on the page), the older, the lower
 * number, if it holds more than half of two; any other group is a new room
 * with the next number. So a room's number moves only when most of it does,
 * and the cut the page shows does not jump when one dot is dragged. The page
 * has no hold and no closed apps: every dot is handed in as live, and nobody
 * as held.
 *
 * Owns: the room numbers and the rule that carries them from one result to
 * the next.
 */

import type { GroupsResult, RoomsNow } from "@proximity/shared";

/** One remembered room. */
export interface RememberedRoom {
  /** Its number: a lower number is an older room. */
  readonly number: number;
  /** Its members' ids, as the last result had them. */
  readonly memberIds: readonly string[];
}

/** Who the page remembers as together. */
export interface RoomMemory {
  /** The rooms, by number. */
  readonly rooms: readonly RememberedRoom[];
  /** The number the next new room is given. */
  readonly nextNumber: number;
}

/** The memory before any result: no rooms. */
export const NO_MEMORY: RoomMemory = Object.freeze({
  rooms: Object.freeze([]),
  nextNumber: 1,
});

/**
 * The rooms to hand the calculation for `dotIds`: each remembered room ranked
 * by its number, oldest first, every dot live, nobody held, and no draw
 * scores, so the lower id stands in for them.
 */
export function roomsToHand(
  memory: RoomMemory,
  dotIds: readonly string[],
): RoomsNow {
  const roomRankOf = new Map<string, number>();
  memory.rooms.forEach((room, rank) => {
    for (const userId of room.memberIds) {
      roomRankOf.set(userId, rank);
    }
  });
  return {
    roomRankOf,
    heldForWidthIds: new Set(),
    heldIds: new Set(),
    liveIds: new Set(dotIds),
  };
}

/**
 * The memory after `result` over `dotIds`, and each group's room number, by
 * the group's place in the result.
 */
export function remember(
  memory: RoomMemory,
  result: GroupsResult,
  dotIds: readonly string[],
): { readonly memory: RoomMemory; readonly groupNumbers: readonly number[] } {
  const onPage = new Set(dotIds);
  const roomOf = new Map<string, RememberedRoom>();
  const presentCount = new Map<number, number>();
  for (const room of memory.rooms) {
    const present = room.memberIds.filter((userId) => onPage.has(userId));
    presentCount.set(room.number, present.length);
    for (const userId of present) {
      roomOf.set(userId, room);
    }
  }
  let nextNumber = memory.nextNumber;
  const groupNumbers = result.groups.map((group) => {
    const held = new Map<number, number>();
    for (const member of group.members) {
      const room = roomOf.get(member.userId);
      if (room !== undefined) {
        held.set(room.number, (held.get(room.number) ?? 0) + 1);
      }
    }
    const majorities = [...held]
      .filter(([number, count]) => 2 * count > (presentCount.get(number) ?? 0))
      .map(([number]) => number)
      .sort((a, b) => a - b);
    const taken = majorities[0];
    if (taken !== undefined) {
      return taken;
    }
    const fresh = nextNumber;
    nextNumber += 1;
    return fresh;
  });
  const rooms = result.groups
    .map((group, place) => ({
      number: groupNumbers[place] ?? 0,
      memberIds: Object.freeze(group.members.map((member) => member.userId)),
    }))
    .sort((a, b) => a.number - b.number);
  return {
    memory: Object.freeze({ rooms: Object.freeze(rooms), nextNumber }),
    groupNumbers,
  };
}
