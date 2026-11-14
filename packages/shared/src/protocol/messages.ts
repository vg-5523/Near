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
import { defineEvent, defineRequest } from "./common.ts";
import { memberKeySchema, nicknameSchema, roomIdSchema } from "./rooms.ts";

/** The longest text the request's schema accepts, in UTF-16 units: a transport bound, not the message limit. */
export const MAX_TEXT_TRANSPORT_LENGTH = 4_000;

/** The token a sender's app makes up for one message, so that it can match the delivered message to its own. */
export const messageTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/u);

/** A delivered message's id: the server's start time and a rising counter, `<startMs>-<counter>`. */
export const messageIdSchema = z.string().regex(/^[0-9]{1,16}-[0-9]{1,15}$/u);

/**
 * Sends a text to the room the sender believes they are in.
 *
 * Refused, with the first that applies: `NO_ROOM` (the sender has no room),
 * `WRONG_ROOM` (the room id is not the sender's room), `EMPTY`, `TOO_LONG`
 * (more code points than the server allows).
 */
export const messageSend = defineRequest({
  name: "message:send",
  payload: z
    .object({
      roomId: z.string().max(64),
      text: z.string().max(MAX_TEXT_TRANSPORT_LENGTH),
      token: messageTokenSchema,
    })
    .readonly(),
  data: z.object({}).readonly(),
  codes: ["NO_ROOM", "WRONG_ROOM", "EMPTY", "TOO_LONG"],
});

/** A refusal code of `message:send`. */
export type MessageRefusalCode = (typeof messageSend.codes)[number];

/** A message delivered to every connected member of its room, the sender included. */
export const messageDelivered = defineEvent({
  name: "message:delivered",
  payload: z
    .object({
      id: messageIdSchema,
      sentAtMs: z.number(),
      roomId: roomIdSchema,
      memberKey: memberKeySchema,
      nickname: nicknameSchema,
      text: z.string().max(MAX_TEXT_TRANSPORT_LENGTH),
      token: messageTokenSchema,
    })
    .readonly(),
});
