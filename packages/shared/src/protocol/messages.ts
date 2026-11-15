/**
 * Messages: a member sends a text to the room they believe they are in, and
 * the server delivers it to every connected member of that room
 * (`docs/specs/002-core-loop.md`, rules 11 to 14).
 *
 * The request's schema bounds the text only by `MAX_TEXT_TRANSPORT_LENGTH`,
 * far above any message length the server allows: "empty" and "too long" are
 * refusals with their own codes, decided by the server in the spec's order, and
 * a schema that enforced them would answer `INVALID_PAYLOAD` first. The room id
 * is likewise any short string, so that a sender with no room is answered
 * `NO_ROOM` whatever room id they give.
 *
 * A refusal is the reply to the request it refuses, so it carries the code and
 * no token: the app knows which message a reply answers.
 */

import { z } from "zod";
import {
  defineEvent,
  defineRequest,
  serverCounterIdSchema,
  timeMsSchema,
} from "./common.ts";
import { memberKeySchema, nicknameSchema, roomIdSchema } from "./rooms.ts";

/**
 * The longest text the request's schema accepts, in code points (the installed
 * zod counts a string's `max` in code points): a transport bound, not the
 * message limit, which is the server's `MAX_MESSAGE_LENGTH` and may not exceed
 * this.
 *
 * It is chosen so that the largest request the schema accepts still fits the
 * server's transport limit, `MAX_MESSAGE_BYTES` in `apps/server/src/transport.ts`,
 * 16,384 bytes. A code point costs at most 6 bytes in the frame: a control
 * character or a lone surrogate is written as a `\u` escape. So the text is at
 * most 2,500 × 6 = 15,000 bytes, which leaves 1,384 bytes for the rest of the
 * frame: a room id of at most 64 code points (384 bytes), a token of at most
 * 64 letters, the field names, the event name and socket.io's framing.
 * `apps/server/src/handlers/rooms.limits.test.ts` sends that largest request.
 */
export const MAX_TEXT_TRANSPORT_LENGTH = 2_500;

/** The longest room id the request's schema accepts, in code points. */
export const MAX_SENT_ROOM_ID_LENGTH = 64;

/** A room id as an app sends it: any short string, so that a wrong one is refused with its request's own code and not as malformed. */
export const sentRoomIdSchema = z.string().max(MAX_SENT_ROOM_ID_LENGTH);

/** The token a sender's app makes up for one message, so that it can match the delivered message to its own. */
export const messageTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/u);

/** A delivered message's id: the server's start time and a rising counter, `<startMs>-<counter>`. */
export const messageIdSchema = serverCounterIdSchema;

/**
 * Sends a text to the room the sender believes they are in.
 *
 * Refused, with the first that applies: `NO_ROOM` (the sender has no room),
 * `WRONG_ROOM` (the room id is not the sender's room), `EMPTY`, `TOO_LONG`
 * (more code points than the server allows),
 * `TOO_FAST` (the sender has had `SEND_LIMIT` messages delivered within
 * `SEND_WINDOW`, `docs/specs/007-send-limit.md`).
 */
export const messageSend = defineRequest({
  name: "message:send",
  payload: z
    .object({
      roomId: sentRoomIdSchema,
      text: z.string().max(MAX_TEXT_TRANSPORT_LENGTH),
      token: messageTokenSchema,
    })
    .readonly(),
  data: z.object({}).readonly(),
  codes: ["NO_ROOM", "WRONG_ROOM", "EMPTY", "TOO_LONG", "TOO_FAST"],
});

/** A refusal code of `message:send`. */
export type MessageRefusalCode = (typeof messageSend.codes)[number];

/** A message delivered to every connected member of its room, the sender included. */
export const messageDelivered = defineEvent({
  name: "message:delivered",
  payload: z
    .object({
      id: messageIdSchema,
      sentAtMs: timeMsSchema,
      roomId: roomIdSchema,
      memberKey: memberKeySchema,
      nickname: nicknameSchema,
      text: z.string().max(MAX_TEXT_TRANSPORT_LENGTH),
      token: messageTokenSchema,
    })
    .readonly(),
});
