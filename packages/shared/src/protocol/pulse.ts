/**
 * A room's pulse (`docs/specs/017-room-pulse.md`): how many messages were
 * sent in it lately, told to whoever enters it, who sees none of them. Never
 * what they say, who wrote them or when each came.
 */

import { z } from "zod";
import { defineEvent, defineRequest } from "./common.ts";
import { sentRoomIdSchema } from "./messages.ts";
import { roomIdSchema } from "./rooms.ts";

/** The highest count told: past it the server says as many. */
export const MAX_PULSE_MESSAGES = 999;

const pulseSchema = z
  .object({
    roomId: roomIdSchema,
    /** Written messages and voice memos delivered within the last `windowMs`, without those of anybody the reader has silenced. */
    messages: z.number().int().min(0).max(MAX_PULSE_MESSAGES),
    windowMs: z.number().int().min(1),
  })
  .readonly();

/** How much was sent in a room lately, as one reader is told it. */
export type Pulse = z.output<typeof pulseSchema>;

/** Sent to a member as they enter a room, behind their room state. */
export const pulseChanged = defineEvent({
  name: "pulse:changed",
  payload: pulseSchema,
});

/** Asks for the pulse of the room the member is in. Refused `WRONG_ROOM` when they are not in it. */
export const pulseState = defineRequest({
  name: "pulse:state",
  payload: z.object({ roomId: sentRoomIdSchema }).readonly(),
  data: pulseSchema,
  codes: ["WRONG_ROOM"],
});
