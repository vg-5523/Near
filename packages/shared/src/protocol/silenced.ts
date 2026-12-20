/**
 * Silencing one person for yourself (`docs/specs/010-silence-a-person.md`): a
 * member stops hearing another, who is never told.
 *
 * Whom the reader has silenced comes back in every room state, as `silenced`,
 * in member keys: the app hides what those members write, say and ask.
 */

import { z } from "zod";
import { defineRequest } from "./common.ts";
import { sentRoomIdSchema } from "./messages.ts";

/**
 * Silences a member of the room the asker believes they are in, or hears them
 * again. The reply carries nothing: the asker's new room state goes to them
 * alone before it, with the reason `members`.
 *
 * Refused, with the first that applies: `WRONG_ROOM` (the asker has no room,
 * or it is not this one), `NOT_HERE` (the key is no other member of the room,
 * the asker's own included), `TOO_MANY` (the asker has silenced as many
 * people as the server keeps).
 */
export const memberSilence = defineRequest({
  name: "member:silence",
  payload: z
    .object({
      roomId: sentRoomIdSchema,
      memberKey: z.string().max(64),
      isSilenced: z.boolean(),
    })
    .readonly(),
  data: z.object({}).readonly(),
  codes: ["WRONG_ROOM", "NOT_HERE", "TOO_MANY"],
});

/** A refusal code of `member:silence`. */
export type SilenceRefusalCode = (typeof memberSilence.codes)[number];
