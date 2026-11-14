/**
 * A member's request for another nickname, handled for the rooms feature with
 * its store and its view (the room names spec, rule 3).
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
import type { Reply } from "@proximity/shared/protocol";
import type { NicknameRefusalCode } from "@proximity/shared/protocol";
import type { RequestContext } from "../feature.ts";
import { nicknameRefusal } from "./nicknameRefusal.ts";
import type { RoomStore } from "./roomStore.ts";
import { RoomViewError, type RoomView } from "./roomView.ts";

/** What a change of nickname is handled with. */
export interface NicknameChange {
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
  const change = {
    kind: "members",
    roomId: room.id,
    arrivedIds: [],
    leftIds: [],
    roomsEndedInto: 0,
  } as const;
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
        view.changedRoomState(memberId, change),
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
 * @throws RoomViewError when the asker is in a room and has no nickname, which
 *   no path leaves a member without.
 */
export function changeNickname(
  change: NicknameChange,
): Reply<Record<string, never>, NicknameRefusalCode> {
  const { context, store } = change;
  const room = roomOfUser(store.stepState(), context.userId);
  const code = nicknameRefusal({
    askerRoomId: room?.id ?? null,
    roomId: change.roomId,
    changesMade:
      room === null ? 0 : store.nicknameChangesOf(context.userId, room.id),
    changesAllowed: change.changesAllowed,
  });
  if (code !== null) {
    context.log.debug("nickname change refused", { code });
    return { ok: false, code };
  }
  // nicknameRefusal answers NO_ROOM for a member with no room.
  if (room === null || store.giveAnotherNickname(context.userId) === null) {
    throw new RoomViewError("A room member has no nickname.");
  }
  tellRoom(context, change.renewView(), room);
  return { ok: true, data: {} };
}
