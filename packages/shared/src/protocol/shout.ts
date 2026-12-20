/**
 * Shout (`docs/specs/012-shout.md`): a member sends a short text that their
 * own room and every room near them hears.
 *
 * Nobody outside the sender's room is told who shouted or anything that could
 * point at them: `from` is `null` there, and no reply says whom a shout
 * reached, since a count would tell where people are.
 */

import { z } from "zod";
import {
  defineEvent,
  defineRequest,
  serverCounterIdSchema,
  timeMsSchema,
} from "./common.ts";
import { sentRoomIdSchema } from "./messages.ts";
import { memberKeySchema, nicknameSchema, roomIdSchema } from "./rooms.ts";

/** The longest shout the request's schema accepts, in code points: a transport bound. The server's own limit, `maxLength`, is at most this. */
export const MAX_SHOUT_TRANSPORT_LENGTH = 500;

const shoutTextSchema = z.string().max(MAX_SHOUT_TRANSPORT_LENGTH);

/** Sent to a connected member of each room a shout reached, and to whoever joins one of them while it is fresh. */
export const shoutHeard = defineEvent({
  name: "shout:heard",
  payload: z
    .object({
      id: serverCounterIdSchema,
      sentAtMs: timeMsSchema,
      /** The reader's own room, whichever room the shout came from. */
      roomId: roomIdSchema,
      text: shoutTextSchema,
      /** Who shouted, for the sender's own room; `null` in any other. */
      from: z
        .object({ memberKey: memberKeySchema, nickname: nicknameSchema })
        .readonly()
        .nullable(),
    })
    .readonly(),
});

/** A shout, as one reader hears it. */
export type HeardShout = z.output<typeof shoutHeard.payload>;

const shoutStateSchema = z
  .object({
    roomId: roomIdSchema,
    /** Whether this server takes shouts at all. */
    isOn: z.boolean(),
    /** The longest shout, in code points. */
    maxLength: z.number().int().min(1).max(MAX_SHOUT_TRANSPORT_LENGTH),
    /** How far a shout reaches, in metres. */
    radiusM: z.number().int().min(1),
    /** How long a member waits between two shouts. */
    cooldownMs: z.number().int().min(1),
    /** When this member may shout again, by the server's clock; `null` when they may now. */
    nextAtMs: timeMsSchema.nullable(),
  })
  .readonly();

/** What one member may do with shouts in one room. */
export type ShoutState = z.output<typeof shoutStateSchema>;

/** Sent to a member as they enter a room, behind their room state, and after a shout of theirs goes out. Never sent while the server takes none. */
export const shoutChangedEvent = defineEvent({
  name: "shout:changed",
  payload: shoutStateSchema,
});

/** Asks what the member may do with shouts in the room they believe they are in. Refused `WRONG_ROOM` when they are not in it. */
export const shoutState = defineRequest({
  name: "shout:state",
  payload: z.object({ roomId: sentRoomIdSchema }).readonly(),
  data: shoutStateSchema,
  codes: ["WRONG_ROOM"],
});

/**
 * Shouts from the room the member believes they are in.
 *
 * Refused, with the first that applies: `OFF` (the server takes no shouts),
 * `WRONG_ROOM`, `EMPTY` (nothing but white space), `TOO_LONG`,
 * `UNSHOWN_CHARACTER` (a line break, a tab or another character a nickname
 * may not hold either), `TOO_SOON` (the member shouted less than
 * `cooldownMs` ago).
 */
export const shoutSend = defineRequest({
  name: "shout:send",
  payload: z
    .object({ roomId: sentRoomIdSchema, text: shoutTextSchema })
    .readonly(),
  data: z.object({}).readonly(),
  codes: [
    "OFF",
    "WRONG_ROOM",
    "EMPTY",
    "TOO_LONG",
    "UNSHOWN_CHARACTER",
    "TOO_SOON",
  ],
});

/** A refusal code of `shout:send`. */
export type ShoutRefusalCode = (typeof shoutSend.codes)[number];
