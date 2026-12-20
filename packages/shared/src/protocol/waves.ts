/**
 * A wave (`docs/specs/016-wave.md`): a member says hello to their room with
 * one press and no words. Nobody who comes later is told of it.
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

/** Sent to every connected member of the room somebody waved in, the one who waved included. */
export const waveWaved = defineEvent({
  name: "wave:waved",
  payload: z
    .object({
      id: serverCounterIdSchema,
      roomId: roomIdSchema,
      sentAtMs: timeMsSchema,
      memberKey: memberKeySchema,
      nickname: nicknameSchema,
    })
    .readonly(),
});

/** One wave. */
export type Wave = z.output<typeof waveWaved.payload>;

const waveStateSchema = z
  .object({
    roomId: roomIdSchema,
    /** When this member may wave again, by the server's clock; `null` when they may now. */
    nextAtMs: timeMsSchema.nullable(),
  })
  .readonly();

/** Whether one member may wave now. */
export type WaveState = z.output<typeof waveStateSchema>;

/** Sent to a member as they enter a room, behind their room state, and after a wave of theirs. */
export const waveChanged = defineEvent({
  name: "wave:changed",
  payload: waveStateSchema,
});

/** Asks whether the member may wave. Refused `WRONG_ROOM` when they are not in the room. */
export const waveState = defineRequest({
  name: "wave:state",
  payload: z.object({ roomId: sentRoomIdSchema }).readonly(),
  data: waveStateSchema,
  codes: ["WRONG_ROOM"],
});

/** Waves at the room. Refused, with the first that applies: `WRONG_ROOM`, `TOO_SOON` (the member waved a little while ago, in any room). */
export const waveSend = defineRequest({
  name: "wave:send",
  payload: z.object({ roomId: sentRoomIdSchema }).readonly(),
  data: z.object({}).readonly(),
  codes: ["WRONG_ROOM", "TOO_SOON"],
});
