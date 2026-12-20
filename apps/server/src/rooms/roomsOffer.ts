/**
 * The rooms feature's offer to every later feature: the `Rooms` object of
 * `featureRooms.ts`, and the two calls through which the rooms feature tells
 * the listeners of a calculation and of a delivered message.
 *
 * It never holds a step state. It is handed the store's two key lookups
 * and its silences, a getter for the view the rooms feature holds now (which it replaces at every
 * calculation and every change of nickname), and the moves of each
 * calculation, worked out by `roomMoves` in user ids. What leaves it is member
 * keys, room ids and rooms as phones are told them: no position, hold,
 * eligibility or user id.
 *
 * Owns: the listeners and their order, turning user ids into member keys for
 * a change, the guard around each listener, and the sends to a room or a
 * member.
 * Delegates: what a room looks like, to the view; sending, to the transport's
 * `sendToUser`.
 * Invariants: `calculated` and `delivered` never throw. Each listener is
 * called in its own `try`; one that throws or returns anything but
 * `undefined` is logged as `room listener failed`, and the rest are still
 * told. Nothing here changes a room, so a listener cannot cause another
 * notification. The log lines carry feature names and listener names only.
 */

import type { RoomMoves } from "@proximity/shared";
import type { MessageNotice, Rooms, RoomsChange } from "../featureRooms.ts";
import type { FeatureContext } from "../feature.ts";
import type { Logger } from "../log.ts";
import { FeatureWiringError } from "../transport.ts";
import type { RoomStore } from "./roomStore.ts";
import { byMemberKey, RoomViewError, type RoomView } from "./roomView.ts";

/** The log message of a listener that threw, returned a value, or rejected. */
export const ROOM_LISTENER_FAILED = "room listener failed";

/** The log message of a calculation's moves that could not be turned into a change, so no feature was told. */
export const ROOM_CHANGE_NOT_TOLD = "room change could not be told";

/** What the offer is made from. */
export interface RoomsOfferParts {
  readonly store: Pick<RoomStore, "memberKeyOf" | "userIdOf" | "silences">;
  /** The view the rooms feature holds now. */
  readonly view: () => Pick<
    RoomView,
    "room" | "roomIdOf" | "memberIdsOf" | "roomsNear"
  >;
  readonly context: Pick<FeatureContext, "sendToUser">;
  readonly log: Logger;
}

/** The offer, and the rooms feature's two ways to tell its listeners. */
export interface RoomsOffer {
  /** What every later feature is handed. */
  readonly rooms: Rooms;
  /** Tells every `roomsChanged` listener what one calculation at `atMs` changed. Tells nobody when nobody moved. Never throws. */
  calculated(moves: RoomMoves, atMs: number): void;
  /** Tells every `messageDelivered` listener of one delivered message. Never throws. */
  delivered(notice: MessageNotice): void;
}

/** One feature's listeners, kept as returning anything so that a returned value is seen. */
interface Registered {
  readonly feature: string;
  readonly roomsChanged?: (change: RoomsChange) => unknown;
  readonly messageDelivered?: (message: MessageNotice) => unknown;
}

/** Turns a calculation's moves into the change a feature is told, in member keys and member-key order. */
function changeOf(
  store: RoomsOfferParts["store"],
  moves: RoomMoves,
  atMs: number,
): RoomsChange {
  const keyed = moves.moves.map((move) => {
    const memberKey = store.memberKeyOf(move.userId);
    if (memberKey === null) {
      throw new RoomViewError("A user who moved has no member key.");
    }
    return { memberKey, from: move.from, to: move.to };
  });
  keyed.sort((a, b) => byMemberKey(a.memberKey, b.memberKey));
  return Object.freeze({
    atMs,
    moves: Object.freeze(
      keyed.map((move) =>
        Object.freeze({ ...move, memberKey: move.memberKey.key }),
      ),
    ),
    ended: moves.ended,
  });
}

/** Makes the offer of one rooms feature. */
export function createRoomsOffer(parts: RoomsOfferParts): RoomsOffer {
  const { store, view, context, log } = parts;
  const registered: Registered[] = [];
  let hasTold = false;

  /** Calls one listener under its own guard, logging a throw or a returned value. */
  function tell(feature: string, listener: string, call: () => unknown): void {
    try {
      const returned = call();
      if (returned === undefined) {
        return;
      }
      log.error(ROOM_LISTENER_FAILED, {
        feature,
        listener,
        reason:
          "returned a value; a listener runs to its end and returns nothing",
      });
      if (returned instanceof Promise) {
        returned.catch((error: unknown) => {
          log.error(ROOM_LISTENER_FAILED, { feature, listener, error });
        });
      }
    } catch (error: unknown) {
      log.error(ROOM_LISTENER_FAILED, { feature, listener, error });
    }
  }

  function tellDelivered(notice: MessageNotice): void {
    const told = Object.freeze({
      id: notice.id,
      roomId: notice.roomId,
      memberKey: notice.memberKey,
      sentAtMs: notice.sentAtMs,
    });
    hasTold = true;
    for (const each of registered) {
      const { messageDelivered } = each;
      if (messageDelivered !== undefined) {
        tell(each.feature, "messageDelivered", () => messageDelivered(told));
      }
    }
  }

  const rooms: Rooms = {
    askerIn(userId, roomId) {
      const memberKey = store.memberKeyOf(userId);
      if (memberKey === null || view().roomIdOf(userId) !== roomId) {
        return null;
      }
      const room = view().room(roomId);
      return room === null ? null : { memberKey: memberKey.key, room };
    },
    memberKeyOf: (userId) => store.memberKeyOf(userId)?.key ?? null,
    hasSilenced(byMemberKey, memberKey) {
      const userId = store.userIdOf(byMemberKey);
      return (
        userId !== null && store.silences.silencedBy(userId).includes(memberKey)
      );
    },
    roomsNear(memberKey, radiusM) {
      const userId = store.userIdOf(memberKey);
      return userId === null ? [] : view().roomsNear(userId, radiusM);
    },
    roomOf(memberKey) {
      const userId = store.userIdOf(memberKey);
      const roomId = userId === null ? null : view().roomIdOf(userId);
      return roomId === null ? null : view().room(roomId);
    },
    room: (roomId) => view().room(roomId),
    sendToRoom(roomId, event, payload) {
      for (const userId of view().memberIdsOf(roomId) ?? []) {
        context.sendToUser(userId, event, payload);
      }
    },
    sendToMember(memberKey, event, payload) {
      const userId = store.userIdOf(memberKey);
      if (userId !== null) {
        context.sendToUser(userId, event, payload);
      }
    },
    noteDelivered: tellDelivered,
    listen(feature, listeners) {
      if (hasTold) {
        throw new FeatureWiringError(
          `The feature ${feature} listens to the rooms after they have told something; a feature listens in its factory.`,
        );
      }
      if (registered.some((each) => each.feature === feature)) {
        throw new FeatureWiringError(
          `The feature ${feature} listens to the rooms twice; a feature listens once.`,
        );
      }
      registered.push({ feature, ...listeners });
    },
  };
  Object.freeze(rooms);

  return {
    rooms,
    calculated(moves, atMs) {
      let change: RoomsChange;
      try {
        if (moves.moves.length === 0) {
          return;
        }
        change = changeOf(store, moves, atMs);
      } catch (error: unknown) {
        log.error(ROOM_CHANGE_NOT_TOLD, { error });
        return;
      }
      hasTold = true;
      for (const each of registered) {
        const { roomsChanged } = each;
        if (roomsChanged !== undefined) {
          tell(each.feature, "roomsChanged", () => roomsChanged(change));
        }
      }
    },
    delivered: tellDelivered,
  };
}
