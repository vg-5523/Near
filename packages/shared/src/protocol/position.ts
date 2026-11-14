/**
 * Reporting where the user is (`docs/specs/002-core-loop.md`, rules 1 to 3).
 *
 * A report carries the user's position and nothing else; the user id is the
 * connection's own. The server stores it and answers with the user's room state:
 * the rooms, members and liveness of the last calculation, and the nicknames
 * as they are when it answers. A nickname is the server's to give: a report
 * from an app that still sends one is accepted, and the field is dropped.
 */

import { z } from "zod";
import { defineRequest, positionSchema } from "./common.ts";
import { roomStateSchema } from "./rooms.ts";

/** How often an open app reports its position, in milliseconds (`REPORT_INTERVAL`). */
export const REPORT_INTERVAL_MS = 30_000;

/**
 * Reports the user's position. The reply is the user's room state, with the
 * reason `reply`.
 */
export const positionReport = defineRequest({
  name: "position:report",
  payload: z.object({ position: positionSchema }).readonly(),
  data: roomStateSchema,
  codes: [],
});
