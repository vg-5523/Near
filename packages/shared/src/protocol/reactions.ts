/**
 * Reactions (`docs/specs/015-reactions.md`): a member puts one emoji on a
 * message or a voice memo of their room, and may change it or take it back.
 *
 * Only who was in the room as a message was delivered may react to it or is
 * told of its reactions: somebody who came later never learns that there was a
 * message. A message is named by the id it was delivered with, a voice memo's
 * by its memo id; the two never meet, being of different shapes.
 */

import { z } from "zod";
import { defineEvent, defineRequest } from "./common.ts";
import { sentRoomIdSchema } from "./messages.ts";
import { memberKeySchema, roomIdSchema } from "./rooms.ts";

/** The longest emoji the schemas accept, in UTF-16 units: a transport bound, past every sequence a phone draws as one. */
export const MAX_EMOJI_TRANSPORT_LENGTH = 40;

const emojiSchema = z.string().min(1).max(MAX_EMOJI_TRANSPORT_LENGTH);

/** A message's id or a voice memo's, as an app names it. */
const sentMessageIdSchema = z.string().min(1).max(64);

const reactionSchema = z
  .object({
    emoji: emojiSchema,
    /** Who reacted with it, the first to do so first. Never empty. */
    memberKeys: z.array(memberKeySchema).min(1).readonly(),
  })
  .readonly();

/** One emoji on a message, and who put it there. */
export type Reaction = z.output<typeof reactionSchema>;

/** A message's reactions, the emoji put there first at the head; empty when the last was taken back. */
const messageReactionsSchema = z
  .object({
    messageId: sentMessageIdSchema,
    reactions: z.array(reactionSchema).readonly(),
  })
  .readonly();

/** The reactions on one message, whole. */
export type MessageReactions = z.output<typeof messageReactionsSchema>;

/** Sent to every connected member who was there for the message, when its reactions change. */
export const reactionChanged = defineEvent({
  name: "reaction:changed",
  payload: z
    .object({
      roomId: roomIdSchema,
      messageId: sentMessageIdSchema,
      reactions: z.array(reactionSchema).readonly(),
    })
    .readonly(),
});

/** Asks for the reactions on every message the member was there for, after a lost connection. Refused `WRONG_ROOM` when they are not in the room. */
export const reactionState = defineRequest({
  name: "reaction:state",
  payload: z.object({ roomId: sentRoomIdSchema }).readonly(),
  data: z
    .object({
      roomId: roomIdSchema,
      messages: z.array(messageReactionsSchema).readonly(),
    })
    .readonly(),
  codes: ["WRONG_ROOM"],
});

/**
 * Puts the member's one reaction on a message, in place of the one they had,
 * or takes it back with `null`. What it changed is told by
 * `reaction:changed`, before the reply.
 *
 * Refused, with the first that applies: `WRONG_ROOM`, `NO_SUCH_MESSAGE` (the
 * room has none with this id that the member was there for, or it is older
 * than the server keeps), `NOT_EMOJI` (the text is not exactly one emoji the
 * server knows), `TOO_FAST` (the member has changed too many lately).
 */
export const reactionSet = defineRequest({
  name: "reaction:set",
  payload: z
    .object({
      roomId: sentRoomIdSchema,
      messageId: sentMessageIdSchema,
      emoji: emojiSchema.nullable(),
    })
    .readonly(),
  data: z.object({}).readonly(),
  codes: ["WRONG_ROOM", "NO_SUCH_MESSAGE", "NOT_EMOJI", "TOO_FAST"],
});
