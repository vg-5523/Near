/**
 * Who moved between rooms at one calculation, and which rooms ended and where
 * their last members went, worked out from the room step's state before and
 * after it.
 *
 * It compares the two states only, and reads neither holds nor eligibility,
 * so it says the same whichever rule the step uses to choose the room that
 * carries on. It speaks in user ids and room ids, as the step does: turning
 * them into member keys is the server's.
 *
 * Invariants: room-id order is by the room's counter, as a number, so room 10
 * comes after room 9. Nothing here sorts a room id as text.
 */

import type { RoomRecord, RoomStepState } from "./room-step.ts";
import { compareUserIds } from "./user-order.ts";

/** One user whose room is another after a calculation; `from` and `to` are never equal. */
export interface UserMove {
  readonly userId: string;
  /** The room left; `null` when the user had none. */
  readonly from: string | null;
  /** The room entered; `null` when the user now has none. */
  readonly to: string | null;
}

/** A room that ended at a calculation. */
export interface EndedRoomMove {
  readonly roomId: string;
  /** The rooms its last members entered at this calculation: the one that took most of them first, then room-id order. Empty when none entered a room. */
  readonly into: readonly string[];
}

/** What one calculation changed about who is in which room. */
export interface RoomMoves {
  /** Every user whose room differs, in `compareUserIds` order. */
  readonly moves: readonly UserMove[];
  /** Every room that ended, in room-id order. */
  readonly ended: readonly EndedRoomMove[];
}

/** Each member's room id, by user id. */
function roomIdByUser(state: RoomStepState): Map<string, string> {
  const byUser = new Map<string, string>();
  for (const room of state.rooms) {
    for (const userId of room.memberIds) {
      byUser.set(userId, room.id);
    }
  }
  return byUser;
}

/** Room-id order: by counter, as a number. */
function byCounter(a: RoomRecord, b: RoomRecord): number {
  return a.counter - b.counter;
}

/** The rooms the members of `ended` entered, most members first, then by counter. */
function intoOf(
  ended: RoomRecord,
  after: ReadonlyMap<string, string>,
  counters: ReadonlyMap<string, number>,
): string[] {
  const counts = new Map<string, number>();
  for (const userId of ended.memberIds) {
    const to = after.get(userId);
    if (to !== undefined) {
      counts.set(to, (counts.get(to) ?? 0) + 1);
    }
  }
  return [...counts]
    .sort(
      ([roomA, countA], [roomB, countB]) =>
        countB - countA ||
        (counters.get(roomA) ?? 0) - (counters.get(roomB) ?? 0),
    )
    .map(([roomId]) => roomId);
}

/** The moves and the ended rooms between the step's state `before` a calculation and `after` it. */
export function roomMoves(
  before: RoomStepState,
  after: RoomStepState,
): RoomMoves {
  const was = roomIdByUser(before);
  const is = roomIdByUser(after);
  const userIds = [...new Set([...was.keys(), ...is.keys()])].sort(
    compareUserIds,
  );
  const moves: UserMove[] = [];
  for (const userId of userIds) {
    const from = was.get(userId) ?? null;
    const to = is.get(userId) ?? null;
    if (from !== to) {
      moves.push(Object.freeze({ userId, from, to }));
    }
  }
  const lasting = new Set(after.rooms.map((room) => room.id));
  const counters = new Map(after.rooms.map((room) => [room.id, room.counter]));
  const ended = before.rooms
    .filter((room) => !lasting.has(room.id))
    .sort(byCounter)
    .map((room) =>
      Object.freeze({
        roomId: room.id,
        into: Object.freeze(intoOf(room, is, counters)),
      }),
    );
  return Object.freeze({
    moves: Object.freeze(moves),
    ended: Object.freeze(ended),
  });
}
