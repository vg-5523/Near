/**
 * A member's message, handled for the rooms feature with its store
 * (`docs/specs/002-core-loop.md`, rules 10 to 14, and the send limit of
 * `docs/specs/007-send-limit.md`).
 *
 * From the check to the reply it runs without an `await`, so no calculation
 * runs in the middle: the message goes to the room the sender is in when it is
 * handled. It is refused with the first code that applies, or delivered to
 * every connected member of the sender's room, the sender included, then
 * told to `onDelivered`, and then answered. A refused message is told to
 * nobody and counts toward no limit; a delivered one is recorded in the send
 * limit before anyone is sent it, at the time it is given. Each send is guarded, so one failure leaves no other member
 * untold.
 *
 * Owns: the order of a delivery and its reply.
 * Delegates: the refusal, to `messageRefusal`; the sender's key, nickname and
 * the message id, to the store; the delivery times, to the send limit.
 * Invariants: it logs the room id and counts only, never a text or a nickname.
 */

import { roomOfUser } from "@proximity/shared";
import type {
  MessageRefusalCode,
  Reply,
  SchemaOutput,
  messageSend,
} from "@proximity/shared/protocol";
import type { MessageNotice } from "../featureRooms.ts";
import type { RequestContext } from "../feature.ts";
import { messageRefusal } from "./messageRefusal.ts";
import type { RoomStore } from "./roomStore.ts";
import type { SendLimitStore } from "./sendLimitStore.ts";
import { RoomViewError } from "./roomView.ts";

/** What a member's message is handled with. */
export interface MessageRequest {
  readonly context: RequestContext;
  readonly store: RoomStore;
  /** The times of each user's latest delivered messages. */
  readonly sendLimit: SendLimitStore;
  /** `MAX_MESSAGE_LENGTH`. */
  readonly maxLength: number;
  readonly payload: SchemaOutput<(typeof messageSend)["payload"]>;
  /** Told of the message once every member has been sent it, before the reply. Never throws. */
  readonly onDelivered: (notice: MessageNotice) => void;
}

/**
 * Delivers the sender's message to their room, or refuses it with the first
 * code that applies.
 *
 * @throws RoomViewError when the sender is in a room and has no member key or
 *   nickname; no path leads to either.
 */
export function deliverMessage(
  request: MessageRequest,
): Reply<Record<string, never>, MessageRefusalCode> {
  const { context, store, payload } = request;
  const room = roomOfUser(store.stepState(), context.userId);
  if (room === null) {
    context.log.debug("message refused", { code: "NO_ROOM" });
    return { ok: false, code: "NO_ROOM" };
  }
  const nowMs = context.clock.now();
  const code = messageRefusal({
    senderRoomId: room.id,
    roomId: payload.roomId,
    text: payload.text,
    maxLength: request.maxLength,
    isTooFast: request.sendLimit.isTooFast(context.userId, nowMs),
  });
  if (code !== null) {
    context.log.debug("message refused", { code });
    return { ok: false, code };
  }
  const memberKey = store.memberKeyOf(context.userId);
  const nickname = store.nicknameOf(context.userId);
  if (memberKey === null || nickname === null) {
    throw new RoomViewError("A room member has no member key or nickname.");
  }
  const delivered = {
    id: store.takeMessageId(),
    sentAtMs: nowMs,
    roomId: room.id,
    memberKey: memberKey.key,
    nickname,
    text: payload.text,
    token: payload.token,
  };
  request.sendLimit.recordDelivery(context.userId, nowMs);
  let failed = 0;
  for (const memberId of room.memberIds) {
    try {
      context.sendToUser(memberId, "message:delivered", delivered);
    } catch (error: unknown) {
      failed += 1;
      context.log.error("message could not be sent", {
        roomId: room.id,
        error,
      });
    }
  }
  context.log.debug("message delivered", {
    roomId: room.id,
    members: room.memberIds.length,
    failed,
  });
  request.onDelivered({
    id: delivered.id,
    roomId: room.id,
    memberKey: delivered.memberKey,
    sentAtMs: delivered.sentAtMs,
  });
  return { ok: true, data: {} };
}
