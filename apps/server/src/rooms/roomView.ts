/**
 * Turns the room step's user ids into what a phone may see: member keys,
 * nicknames and whether each member is live (`docs/specs/002-core-loop.md`,
 * rules 3, 4 and 8 to 9).
 *
 * `mergedFrom` is the reader's own as well, from the store, and goes beside
 * the room in every state with a room, replies and `members` states included.
 *
 * Every room state the server sends is built here; the one other place a user
 * id becomes a member key is the rooms handler, which gives a delivered message
 * its sender's key from the store. Members and liveness are the last
 * calculation's; nicknames are read from the store when a room's member list is
 * first built. A view is made once per calculation, and again whenever a
 * nickname changes, and builds each room's member list once, however many
 * members are told: each recipient's own member key, `you`, goes beside that
 * shared room in their own state, never inside it.
 *
 * Each recipient's reach, `reachM`, goes beside the room too, since it is
 * measured from them. It is worked out from the positions the last
 * calculation used, and from another member's position only through the
 * centre of its privacy square, which `roomReachM` alone does.
 *
 * A reader with no room is told instead, as `nearby`, the band of how many
 * others were present in their part of town at the last calculation. The
 * people of each part are counted once for a view. Whom the reader has
 * silenced goes beside the room as well, to them alone.
 */

import {
  areaOf,
  isInShoutReach,
  nearbyBandOf,
  roomReachM,
  type Position,
  type ReachSettings,
  type RoomChange,
  type RoomRecord,
  type RoomStepState,
} from "@proximity/shared";
import {
  NEARBY_AREA_M,
  roomStateOf,
  type NearbyBand,
  type Renames,
  type Room,
  type RoomState,
  type RoomStateReason,
} from "@proximity/shared/protocol";
import type { MemberKey, RoomStore } from "./roomStore.ts";

/** A room has no call sign, or a room member, or a user told their room state, has no member key, nickname or calculated position, though each has reported. Never expected. */
export class RoomViewError extends Error {
  override name = "RoomViewError";
}

/** The room states of one calculation's result, with the nicknames as they were when each room's member list was first built. */
export interface RoomView {
  /** A room state for `userId` with no member list change: their room, or `null`, with `reason`. */
  plainRoomState(
    userId: string,
    room: RoomRecord | null,
    reason: RoomStateReason,
  ): RoomState;
  /** The room state step 6g sends to `userId` for their change. */
  changedRoomState(userId: string, change: RoomChange): RoomState;
  /** The room with this id, as its members are told it. Returns `null` when the calculation left no such room. */
  room(roomId: string): Room | null;
  /** The id of the room `userId` is in. Returns `null` when they have none. */
  roomIdOf(userId: string): string | null;
  /** The user ids of the room's members. Returns `null` when the calculation left no such room. */
  memberIdsOf(roomId: string): readonly string[] | null;
  /** The ids of the rooms with a member within `radiusM` metres of `userId`, their own among them, between the centres of privacy squares. Empty when they have no room. */
  roomsNear(userId: string, radiusM: number): readonly string[];
}

/** The user's member key; throws when they have none, which a user who has reported always has, and every room member and every user told a room state has reported. */
function requireMemberKey(store: RoomStore, userId: string): MemberKey {
  const memberKey = store.memberKeyOf(userId);
  if (memberKey === null) {
    throw new RoomViewError("A user who has reported has no member key.");
  }
  return memberKey;
}

/** Member-key order: by the keys' numbers, so that `m10` comes after `m9`. */
export function byMemberKey(a: MemberKey, b: MemberKey): number {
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
  // Frozen whole: the one built room is shared by every reader of this view, features included.
  const callSign = store.callSignOf(room.id);
  if (callSign === null) {
    throw new RoomViewError("A room has no call sign.");
  }
  return Object.freeze({
    id: room.id,
    callSign,
    beganAtMs: room.beganAtMs,
    members: Object.freeze(
      members.map((member) =>
        Object.freeze({ ...member, memberKey: member.memberKey.key }),
      ),
    ),
  });
}

/** The position a room member had at the last calculation; throws when there is none, which a room member always has. */
function requireCalculatedPosition(store: RoomStore, userId: string): Position {
  const position = store.calculatedPositionOf(userId);
  if (position === null) {
    throw new RoomViewError("A room member has no calculated position.");
  }
  return position;
}

/**
 * How far `room` reaches from `readerId`, over every other member, live or
 * not; `null` with no room or no other member. The reader is left out by
 * user id, never by having an equal position.
 */
function reachOf(
  store: RoomStore,
  reach: ReachSettings,
  readerId: string,
  room: RoomRecord | null,
): number | null {
  if (room === null) {
    return null;
  }
  const others = room.memberIds
    .filter((userId) => userId !== readerId)
    .map((userId) => requireCalculatedPosition(store, userId));
  return roomReachM(requireCalculatedPosition(store, readerId), others, reach);
}

/** The nickname changes the user has in `room`, of `allowed` in each; `null` with no room. */
function renamesOf(
  store: RoomStore,
  allowed: number,
  userId: string,
  room: RoomRecord | null,
): Renames | null {
  return room === null
    ? null
    : {
        left: Math.max(0, allowed - store.nicknameChangesOf(userId, room.id)),
        allowed,
      };
}

/** How many of `positions` fall in each part of town that has any. */
function countByArea(
  positions: Iterable<Position>,
): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const position of positions) {
    const area = areaOf(position, NEARBY_AREA_M);
    counts.set(area, (counts.get(area) ?? 0) + 1);
  }
  return counts;
}

/** What a view is made with: the reach's settings, and how many times a member may change their nickname in one room. */
export interface RoomViewSettings extends ReachSettings {
  readonly nicknameChangesPerRoom: number;
}

/** The view of `state`, the result of the last calculation, with `store`'s keys and positions, its nicknames as they are when each room is first asked for, and `settings`. */
export function createRoomView(
  store: RoomStore,
  state: RoomStepState,
  settings: RoomViewSettings,
): RoomView {
  const built = new Map<string, Room>();
  const records = new Map(state.rooms.map((room) => [room.id, room]));
  const roomIdsByUser = new Map(
    state.rooms.flatMap((room) =>
      room.memberIds.map((userId) => [userId, room.id] as const),
    ),
  );

  let peopleByArea: ReadonlyMap<string, number> | null = null;

  /** The band of how many others were present in the part of town the reader last reported from; `null` when no report of theirs is kept. */
  function nearbyOf(readerId: string): NearbyBand | null {
    const own = store.reportedPositionOf(readerId);
    if (own === null) {
      return null;
    }
    peopleByArea ??= countByArea(store.calculatedPositionsByUser().values());
    const area = areaOf(own, NEARBY_AREA_M);
    const counted = store.calculatedPositionOf(readerId);
    const isCounted =
      counted !== null && areaOf(counted, NEARBY_AREA_M) === area;
    return nearbyBandOf((peopleByArea.get(area) ?? 0) - (isCounted ? 1 : 0));
  }

  function roomFor(room: RoomRecord): Room {
    let cached = built.get(room.id);
    if (cached === undefined) {
      cached = buildRoom(store, state, room);
      built.set(room.id, cached);
    }
    return cached;
  }

  function recordOf(roomId: string): RoomRecord {
    const room = records.get(roomId);
    if (room === undefined) {
      throw new RoomViewError("A change names a room the state does not hold.");
    }
    return room;
  }

  function plainRoomState(
    userId: string,
    room: RoomRecord | null,
    reason: RoomStateReason,
  ): RoomState {
    return roomStateOf({
      reason,
      you: requireMemberKey(store, userId).key,
      room: room === null ? null : roomFor(room),
      reachM: reachOf(store, settings, userId, room),
      renames: renamesOf(store, settings.nicknameChangesPerRoom, userId, room),
      mergedFrom: room === null ? [] : store.mergedFromOf(userId),
      nearby: room === null ? nearbyOf(userId) : null,
      silenced: store.silences.silencedBy(userId),
    });
  }

  return {
    plainRoomState,
    room(roomId) {
      const record = records.get(roomId);
      return record === undefined ? null : roomFor(record);
    },
    roomIdOf: (userId) => roomIdsByUser.get(userId) ?? null,
    memberIdsOf: (roomId) => records.get(roomId)?.memberIds ?? null,
    roomsNear(userId, radiusM) {
      if (!roomIdsByUser.has(userId)) {
        return [];
      }
      const from = requireCalculatedPosition(store, userId);
      const reach = { radiusM, cellM: settings.privacyCellM };
      return state.rooms
        .filter(({ memberIds }) =>
          memberIds.some((memberId) =>
            isInShoutReach(
              from,
              requireCalculatedPosition(store, memberId),
              reach,
            ),
          ),
        )
        .map(({ id }) => id);
    },
    changedRoomState(userId, change) {
      switch (change.kind) {
        case "left":
          return plainRoomState(userId, null, "left");
        case "entered":
          return plainRoomState(userId, recordOf(change.roomId), "entered");
        case "merged":
          return plainRoomState(userId, recordOf(change.roomId), "merged");
        case "members": {
          return {
            ...plainRoomState(userId, recordOf(change.roomId), "members"),
            arrived: keysInOrder(store, change.arrivedIds),
            left: keysInOrder(store, change.leftIds),
            joined: change.joined,
          };
        }
      }
    },
  };
}
