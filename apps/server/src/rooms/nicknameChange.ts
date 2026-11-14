/**
 * A member's request for another nickname, handled for the rooms feature with
 * its store and its view (spec 004, rule 3).
 *
 * From the check to the reply it runs without an `await`, so two requests at
 * once cannot both pass the check, and no calculation runs in the middle. A
 * change is told at once and in this order: the nickname changes, the view is
 * replaced (it caches each room's member list), every connected member of the
 * room, the asker included, is sent a room state built for them, and then the
 * reply goes. Each send is guarded, so one failure leaves no other member
 * untold.
 *
 * Owns: the order of a change and its telling.
 * Delegates: the refusal, to `nicknameRefusal`; making the nickname, to the
 * store; each member's room state, to the view.
 * Invariants: it logs the room id and counts only, never a nickname.
 */

import { roomOfUser, type RoomRecord } from "@proximity/shared";
import type { NicknameRefusalCode, Reply } from "@proximity/shared/protocol";
import type { RequestContext } from "../feature.ts";
import { nicknameRefusal } from "./nicknameRefusal.ts";
import type { RoomStore } from "./roomStore.ts";
import { RoomViewError, type RoomView } from "./roomView.ts";

/** What a request for another nickname is handled with. */
export interface NicknameRequest {
  readonly context: RequestContext;
  readonly store: RoomStore;
  /** `NICKNAME_CHANGES_PER_ROOM`. */
  readonly changesAllowed: number;
  /** The room id the request was sent with. */
  readonly roomId: string;
  /** Replaces the feature's view with one made now, and returns it. */
  readonly renewView: () => RoomView;
}

/** Sends every connected member of `room` their room state after a member's nickname changed, each with their own `you`. */
function tellRoom(
  context: RequestContext,
  view: RoomView,
  room: RoomRecord,
): void {
  let sent = 0;
  let failed = 0;
  for (const memberId of room.memberIds) {
    if (!context.isConnected(memberId)) {
      continue;
    }
    try {
      context.sendToUser(
        memberId,
        "room:state",
        view.plainRoomState(memberId, room, "members"),
      );
      sent += 1;
    } catch (error: unknown) {
      failed += 1;
      context.log.error("room state could not be sent", {
        roomId: room.id,
        error,
      });
    }
  }
  context.log.debug("nickname changed", {
    roomId: room.id,
    members: room.memberIds.length,
    sent,
    failed,
  });
}

/**
 * Gives the asker another nickname and tells their room, or refuses with the
 * first code that applies.
 *
 * @throws RoomViewError when the refusal let through an asker with no room, or
 *   the asker is in a room and has no nickname; no path leads to either.
 * @throws NicknameError when the store cannot make the nickname: the random
 *   source drew outside its bound, or nothing is kept for the asker's room.
 */
export function changeNickname(
  request: NicknameRequest,
): Reply<Record<string, never>, NicknameRefusalCode> {
  const { context, store } = request;
  const room = roomOfUser(store.stepState(), context.userId);
  const code = nicknameRefusal({
    askerRoomId: room?.id ?? null,
    roomId: request.roomId,
    changesMade:
      room === null ? 0 : store.nicknameChangesOf(context.userId, room.id),
    changesAllowed: request.changesAllowed,
  });
  if (code !== null) {
    context.log.debug("nickname change refused", { code });
    return { ok: false, code };
  }
  // nicknameRefusal answers NO_ROOM for a member with no room.
  if (room === null) {
    throw new RoomViewError(
      "A request nicknameRefusal let through has no room.",
    );
  }
  if (store.giveAnotherNickname(context.userId) === null) {
    throw new RoomViewError("A room member has no nickname.");
  }
  tellRoom(context, request.renewView(), room);
  return { ok: true, data: {} };
}
