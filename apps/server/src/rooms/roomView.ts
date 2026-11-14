/**
 * Turns the room step's user ids into what a phone may see: member keys,
 * nicknames and whether each member is live (`docs/specs/002-core-loop.md`,
 * rules 3, 4 and 8 to 9).
 *
 * Every room state the server sends is built here; the one other place a user
 * id becomes a member key is the rooms handler, which gives a delivered message
 * its sender's key from the store. Liveness and nicknames are the last
 * calculation's. A view is made once per calculation, and builds each room's
 * member list once, however many members are told.
 */

import type { RoomChange, RoomRecord, RoomStepState } from "@proximity/shared";
import type {
  Room,
  RoomState,
  RoomStateReason,
} from "@proximity/shared/protocol";
import type { MemberKey, RoomStore } from "./roomStore.ts";

/** A room member has no member key or nickname, though every member has reported. Never expected. */
export class RoomViewError extends Error {
  override name = "RoomViewError";
}

/** The room states of one calculation's result. */
export interface RoomView {
  /** A room state with no member list change: the user's room, or `null`, with `reason`. */
  plainRoomState(room: RoomRecord | null, reason: RoomStateReason): RoomState;
  /** The room state step 6g sends for one user's change. */
  changedRoomState(change: RoomChange): RoomState;
}

/** The user's member key; throws when they have none, which a room member always has. */
function requireMemberKey(store: RoomStore, userId: string): MemberKey {
  const memberKey = store.memberKeyOf(userId);
  if (memberKey === null) {
    throw new RoomViewError("A room member has no member key.");
  }
  return memberKey;
}

/** Member-key order: by the keys' numbers, so that `m10` comes after `m9`. */
function byMemberKey(a: MemberKey, b: MemberKey): number {
  return a.number - b.number;
}

function keysInOrder(store: RoomStore, userIds: readonly string[]): string[] {
  return userIds
    .map((userId) => requireMemberKey(store, userId))
    .sort(byMemberKey)
    .map((memberKey) => memberKey.key);
}

function buildRoom(
  store: RoomStore,
  state: RoomStepState,
  room: RoomRecord,
): Room {
  const members = room.memberIds.map((userId) => {
    const nickname = store.nicknameOf(userId);
    if (nickname === null) {
      throw new RoomViewError("A room member has no nickname.");
    }
    return {
      memberKey: requireMemberKey(store, userId),
      nickname,
      isLive: state.liveIds.has(userId),
    };
  });
  members.sort((a, b) => byMemberKey(a.memberKey, b.memberKey));
  return {
    id: room.id,
    beganAtMs: room.beganAtMs,
    members: members.map((member) => ({
      ...member,
      memberKey: member.memberKey.key,
    })),
  };
}

/** The view of `state`, the result of the last calculation, with `store`'s keys and nicknames. */
export function createRoomView(
  store: RoomStore,
  state: RoomStepState,
): RoomView {
  const built = new Map<string, Room>();

  function roomFor(room: RoomRecord): Room {
    let cached = built.get(room.id);
    if (cached === undefined) {
      cached = buildRoom(store, state, room);
      built.set(room.id, cached);
    }
    return cached;
  }

  function recordOf(roomId: string): RoomRecord {
    const room = state.rooms.find((candidate) => candidate.id === roomId);
    if (room === undefined) {
      throw new RoomViewError("A change names a room the state does not hold.");
    }
    return room;
  }

  function plainRoomState(
    room: RoomRecord | null,
    reason: RoomStateReason,
  ): RoomState {
    return {
      reason,
      room: room === null ? null : roomFor(room),
      arrived: [],
      left: [],
      roomsEndedInto: 0,
    };
  }

  return {
    plainRoomState,
    changedRoomState(change) {
      switch (change.kind) {
        case "left":
          return plainRoomState(null, "left");
        case "entered":
          return plainRoomState(recordOf(change.roomId), "entered");
        case "members":
          return {
            reason: "members",
            room: roomFor(recordOf(change.roomId)),
            arrived: keysInOrder(store, change.arrivedIds),
            left: keysInOrder(store, change.leftIds),
            roomsEndedInto: change.roomsEndedInto,
          };
      }
    },
  };
}
