/**
 * Light up (`docs/specs/018-light-up.md`): a member asks their room to light
 * up, and every phone whose owner says yes shows the same colour for a
 * little while, so that they can find each other.
 *
 * No phone lights alone: the one who asks says yes by asking, and the screens
 * light together once somebody else does. Who has said yes is told to nobody,
 * only how many.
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

/** How many colours a light may have; the app has one for each. */
export const LIGHT_COLOURS = 4;

/** The fewest phones that are ever lit at once. */
export const MIN_LIT = 2;

const lightSchema = z
  .object({
    id: serverCounterIdSchema,
    /** Who asked. */
    from: z
      .object({ memberKey: memberKeySchema, nickname: nicknameSchema })
      .readonly(),
    /** The colour every lit phone shows, one of `LIGHT_COLOURS`; `null` for a member who has not said yes, who is not told what to look for. */
    colour: z
      .number()
      .int()
      .min(0)
      .max(LIGHT_COLOURS - 1)
      .nullable(),
    /** Whether the phones are lit; until somebody else says yes, they wait. */
    isLit: z.boolean(),
    /** How many have said yes, the one who asked among them. */
    count: z.number().int().min(1),
    /** Whether the reader has said yes. */
    isYours: z.boolean(),
    /** When the light goes out, or the question lapses, by the server's clock. */
    endsAtMs: timeMsSchema,
  })
  .readonly();

/** A light that is asked for or on, as one reader is told it. */
export type Light = z.output<typeof lightSchema>;

const lightStateSchema = z
  .object({
    roomId: roomIdSchema,
    /** Whether this server lets a room light up at all. */
    isOn: z.boolean(),
    light: lightSchema.nullable(),
    /** The room's light before, and the most phones that were lit at once: 0 when nobody else said yes. */
    last: z
      .object({ id: serverCounterIdSchema, most: z.number().int().min(0) })
      .readonly()
      .nullable(),
    /** When the room may be asked again, by the server's clock; `null` when it may be now. */
    nextAtMs: timeMsSchema.nullable(),
    /** How long the phones stay lit. */
    litMs: z.number().int().min(1),
  })
  .readonly();

/** What one member is told about lighting up in their room. */
export type LightState = z.output<typeof lightStateSchema>;

/** Sent to every connected member when the room's light changes, and to whoever enters the room, behind their room state. Never sent while the server has it off. */
export const lightChanged = defineEvent({
  name: "light:changed",
  payload: lightStateSchema,
});

/** Asks how the room's light stands. Refused `WRONG_ROOM` when the member is not in the room. */
export const lightState = defineRequest({
  name: "light:state",
  payload: z.object({ roomId: sentRoomIdSchema }).readonly(),
  data: lightStateSchema,
  codes: ["WRONG_ROOM"],
});

/**
 * Asks the room to light up; the asker says yes by asking. Refused, with the
 * first that applies: `OFF`, `WRONG_ROOM`, `ALREADY_ASKED` (a light is asked
 * for or on), `TOO_SOON` (the room was asked a little while ago, by anybody).
 */
export const lightAsk = defineRequest({
  name: "light:ask",
  payload: z.object({ roomId: sentRoomIdSchema }).readonly(),
  data: z.object({}).readonly(),
  codes: ["OFF", "WRONG_ROOM", "ALREADY_ASKED", "TOO_SOON"],
});

/** Says yes to the room's light, or takes it back, which darkens the member's phone. Refused `WRONG_ROOM`, or `ENDED` when the room has no light with this id. */
export const lightAnswer = defineRequest({
  name: "light:answer",
  payload: z
    .object({
      roomId: sentRoomIdSchema,
      lightId: serverCounterIdSchema,
      isYes: z.boolean(),
    })
    .readonly(),
  data: z.object({}).readonly(),
  codes: ["WRONG_ROOM", "ENDED"],
});
