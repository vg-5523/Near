/**
 * Reporting where the user is.
 *
 * The least that proves the path from the app to the server and back: the app
 * reports a position and the server acknowledges it with the time it received it.
 */

import { z } from "zod";
import { defineRequest, positionSchema } from "./common.ts";

/** Reports the user's position. The reply carries the server's time of receipt, in epoch milliseconds. */
export const positionReport = defineRequest({
  name: "position:report",
  payload: z.object({ position: positionSchema }).readonly(),
  data: z.object({ receivedAtMs: z.number() }).readonly(),
  codes: [],
});
