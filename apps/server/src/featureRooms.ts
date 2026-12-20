/**
 * The rooms as a feature other than the rooms feature may know and use them:
 * the object every later feature is handed as `start.rooms`.
 *
 * A feature reads a room exactly as its members' phones are told it, checks
 * that the user behind a request is in the room they name, sends its own
 * events to a room or a member, and is told, through its listeners, of every
 * calculation that moved someone and of every delivered message.
 *
 * Nothing here is a position, a distance, a hold, who is eligible, a
 * message's text, or a user id other than the one a feature hands
 * in. A user id never comes out.
 *
 * Order: a listener is called after everything the rooms feature sends for
 * the same calculation or message, and runs to its end in the rooms feature's
 * own turn. It must not `await` or return a promise: one that returns anything
 * but `undefined`, or throws, is logged as `room listener failed`, and the
 * other features are still told. A request a feature handles after a
 * calculation finds both the rooms and every feature's state moved on.
 *
 * Rules for a feature's requests: a request about a room carries the room id
 * and is answered with one code, `WRONG_ROOM`, whenever `askerIn` is `null`, so
 * a reply never says whether a room exists; a request that names a member is
 * answered with one code unless that member is in the asker's room now; and no
 * reply depends on what a send did.
 *
 * It imports nothing of the server, so a feature compiles against it alone.
 */

import type {
  EventName,
  EventPayload,
  Room,
  UserId,
} from "@proximity/shared/protocol";

/**
 * Any event but the rooms feature's two, and the one that tells an app to stop
 * reconnecting.
 *
 * `connection:welcome` stays sendable, and the app replaces the last welcome
 * it holds with each one it receives, server time included: a feature does not
 * send it. The probe in the tests sends it as a mark only because a test-only
 * event cannot be sent.
 */
export type FeatureEventName = Exclude<
  EventName,
  "room:state" | "message:delivered" | "connection:replaced"
>;

/** One member whose room is another after a calculation; `from` and `to` are never equal. */
export interface MemberMove {
  readonly memberKey: string;
  /** The room left; `null` when the member had none. */
  readonly from: string | null;
  /** The room entered; `null` when the member now has none. */
  readonly to: string | null;
}

/** A room that ended at a calculation. */
export interface EndedRoom {
  readonly roomId: string;
  /** The rooms its last members entered at this calculation: the one that took most of them first, then room-id order. Empty when none entered a room. */
  readonly into: readonly string[];
}

/** What one calculation changed about who is in which room. */
export interface RoomsChange {
  /** The calculation's time. A room began at it exactly when its `beganAtMs` equals this. */
  readonly atMs: number;
  /** Every member whose room differs, in member-key order. Never empty. */
  readonly moves: readonly MemberMove[];
  /** Every room that ended, in room-id order: by the room's counter, as a number. */
  readonly ended: readonly EndedRoom[];
}

/** A message that was delivered, written or spoken: its id, where, when and whose. Never what it says. */
export interface MessageNotice {
  /** The id the members' phones know it by: a message's, or a voice memo's. */
  readonly id: string;
  readonly roomId: string;
  /** Its sender's member key. */
  readonly memberKey: string;
  readonly sentAtMs: number;
}

/** What a feature asks to be told. Each runs to its end in the rooms feature's own turn and returns nothing. */
export interface RoomListeners {
  readonly roomsChanged?: (change: RoomsChange) => void;
  readonly messageDelivered?: (message: MessageNotice) => void;
}

/** The user behind a request, as a member of the room they named. */
export interface Asker {
  readonly memberKey: string;
  readonly room: Room;
}

/**
 * The rooms, as a feature other than the rooms feature may know and use them.
 *
 * `room`, `roomOf` and `askerIn` throw `RoomViewError` when a room cannot be
 * built, which is never expected; it is not turned into `null`, which would
 * say "no room" about a room that exists.
 */
export interface Rooms {
  /** The asker, when `roomId` is the room they are in now. `null` in every other case: no report yet, no room, another room, no such room. */
  askerIn(userId: UserId, roomId: string): Asker | null;
  /** The member key of the user behind a request or a hook; `null` before their first report. */
  memberKeyOf(userId: UserId): string | null;
  /** Whether the member `byMemberKey` has silenced `memberKey` for themselves. A feature that tells a member something another wrote asks first, and never says the answer. */
  hasSilenced(byMemberKey: string, memberKey: string): boolean;
  /**
   * The rooms with at least one member within `radiusM` metres of this
   * member, their own among them, measured between the centres of privacy
   * squares; none for a member with no room. Which rooms are near says where
   * people are: never tell it, or their number, to anyone.
   */
  roomsNear(memberKey: string, radiusM: number): readonly string[];
  /** The room this member is in, as its members' phones are told it; `null` when they have none. */
  roomOf(memberKey: string): Room | null;
  /** The room with this id; `null` when no such room exists now. */
  room(roomId: string): Room | null;
  /**
   * Sends to every connected member of the room; to nobody when the room does
   * not exist.
   *
   * @throws WirePayloadError when the payload fails the event's schema and a
   *   member is connected, before anyone is told.
   */
  sendToRoom<N extends FeatureEventName>(
    roomId: string,
    event: N,
    payload: EventPayload<N>,
  ): void;
  /**
   * Sends to one member, in a room or not; to nobody when the key is nobody's
   * or they have no connection. A member has a key only once they have
   * reported, so anything for a user who never has travels in a reply.
   *
   * @throws WirePayloadError when the payload fails the event's schema and the
   *   member is connected.
   */
  sendToMember<N extends FeatureEventName>(
    memberKey: string,
    event: N,
    payload: EventPayload<N>,
  ): void;
  /** Tells every `messageDelivered` listener of a message this feature delivered itself, as a voice memo is. Never throws. */
  noteDelivered(message: MessageNotice): void;
  /**
   * Registers this feature's listeners, once, in its factory.
   *
   * @throws FeatureWiringError for a second call with one name, or once
   *   anything has been told.
   */
  listen(feature: string, listeners: RoomListeners): void;
}
