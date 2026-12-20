/**
 * Pausing (`docs/specs/013-pause.md`): a person leaves their room and is
 * placed in none until they go on.
 *
 * Only the pause is told to the server. A paused phone reports no position,
 * so going on is the next `position:report` and needs no request of its own.
 * The wait before going on is the app's to keep, from `RESUME_WAIT_MS`.
 */

import { z } from "zod";
import { defineRequest } from "./common.ts";

/** How long after pausing a person can go on (`RESUME_WAIT`), in milliseconds. */
export const RESUME_WAIT_MS = 2 * 60_000;

/**
 * Says the user has paused. The server forgets their position at once, and
 * they leave their room at the next calculation. It is never refused, and
 * asking again changes nothing: the app asks on every connection while the
 * user is paused, so a pause made offline is heard.
 */
export const roomPause = defineRequest({
  name: "room:pause",
  payload: z.object({}).readonly(),
  data: z.object({}).readonly(),
  codes: [],
});
