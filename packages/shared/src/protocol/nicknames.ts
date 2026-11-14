/**
 * Asking for another nickname (the room names spec, rule 3): a member asks the
 * server for another nickname in the room they believe they are in, and the
 * server gives one it makes itself. No nickname is ever sent by an app.
 *
 * The room id is any short string, as in `message:send`, so that a wrong one
 * is refused with its code and not as malformed. The reply carries nothing: the
 * new nickname reaches every connected member of the room, the asker included,
 * in a `room:state` with the reason `members`, before the reply.
 */

import { z } from "zod";
import { defineRequest } from "./common.ts";
import { MAX_SENT_ROOM_ID_LENGTH } from "./messages.ts";

/**
 * Asks for another nickname in the room the member believes they are in.
 *
 * Refused, with the first that applies: `NO_ROOM` (the member has none),
 * `WRONG_ROOM` (the room id is not the member's room), `NO_MORE` (the member
 * has changed their nickname as many times in this room as the server allows).
 */
export const nicknameAnother = defineRequest({
  name: "nickname:another",
  payload: z
    .object({ roomId: z.string().max(MAX_SENT_ROOM_ID_LENGTH) })
    .readonly(),
  data: z.object({}).readonly(),
  codes: ["NO_ROOM", "WRONG_ROOM", "NO_MORE"],
});

/** A refusal code of `nickname:another`. */
export type NicknameRefusalCode = (typeof nicknameAnother.codes)[number];
