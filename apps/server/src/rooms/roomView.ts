/**
 * Turns the room step's user ids into what a phone may see: member keys,
 * nicknames and whether each member is live (`docs/specs/002-core-loop.md`,
 * rules 4 and 8 to 9).
 *
 * Every room state the server sends is built here, so this is the one place a
 * user id becomes a member key. Liveness is the last calculation's.
 */

import type { RoomChange, RoomRecord, RoomStepState } from "@proximity/shared";
import type { RoomState, RoomStateReason } from "@proximity/shared/protocol";
import type { RoomStore } from "./roomStore.ts";

/** A room member has no member key or nickname, though every member has reported. Never expected. */
export class RoomViewError extends Error {
  override name = "RoomViewError";
}

function memberNumber(memberKey: string): number {
  return Number(memberKey.slice(1));
}

function keyOf(store: RoomStore, userId: string): string {
  const memberKey = store.memberKeyOf(userId);
  if (memberKey === null) {
    throw new RoomViewError("A room member has no member key.");
  }
  return memberKey;
}

function byMemberKey(a: string, b: string): number {
  return memberNumber(a) - memberNumber(b);
}

function roomOf(
  store: RoomStore,
  state: RoomStepState,
  room: RoomRecord,
): NonNullable<RoomState["room"]> {
  const members = room.memberIds.map((userId) => {
    const nickname = store.nicknameOf(userId);
    if (nickname === null) {
      throw new RoomViewError("A room member has no nickname.");
    }
    return {
      memberKey: keyOf(store, userId),
      nickname,
      isLive: state.liveIds.has(userId),
    };
  });
  members.sort((a, b) => byMemberKey(a.memberKey, b.memberKey));
  return { id: room.id, beganAtMs: room.beganAtMs, members };
}

function findRoom(state: RoomStepState, roomId: string): RoomRecord {
  const room = state.rooms.find((candidate) => candidate.id === roomId);
  if (room === undefined) {
    throw new RoomViewError("A change names a room the state does not hold.");
  }
  return room;
}

/**
 * A room state with no member list change: the user's room, or `null`, with
 * `reason`.
 */
export function plainRoomState(
  store: RoomStore,
  state: RoomStepState,
  room: RoomRecord | null,
  reason: RoomStateReason,
): RoomState {
  return {
    reason,
    room: room === null ? null : roomOf(store, state, room),
    arrived: [],
    left: [],
    roomsEndedInto: 0,
  };
}

/** The room state step 6g sends for one user's change, from the state after the calculation. */
export function changedRoomState(
  store: RoomStore,
  state: RoomStepState,
  change: RoomChange,
): RoomState {
  switch (change.kind) {
    case "left":
      return plainRoomState(store, state, null, "left");
    case "entered":
      return plainRoomState(
        store,
        state,
        findRoom(state, change.roomId),
        "entered",
      );
    case "members":
      return {
        reason: "members",
        room: roomOf(store, state, findRoom(state, change.roomId)),
        arrived: change.arrivedIds
          .map((userId) => keyOf(store, userId))
          .sort(byMemberKey),
        left: change.leftIds
          .map((userId) => keyOf(store, userId))
          .sort(byMemberKey),
        roomsEndedInto: change.roomsEndedInto,
      };
  }
}
