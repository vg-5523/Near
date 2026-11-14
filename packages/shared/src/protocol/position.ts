/**
 * Reporting where the user is (`docs/specs/002-core-loop.md`, rules 1 to 3).
 *
 * A report carries the user's position and nickname; the user id is the
 * connection's own. The server stores it and answers with the user's room state
 * as it stood after the last calculation.
 */

import { z } from "zod";
import { defineRequest, positionSchema } from "./common.ts";
import { nicknameSchema, roomStateSchema } from "./rooms.ts";

/** How often an open app reports its position, in milliseconds (`REPORT_INTERVAL`). */
export const REPORT_INTERVAL_MS = 30_000;

/**
 * Reports the user's position and nickname. The reply is the user's room state
 * after the last calculation, with the reason `reply`.
 */
export const positionReport = defineRequest({
  name: "position:report",
  payload: z
    .object({ position: positionSchema, nickname: nicknameSchema })
    .readonly(),
  data: roomStateSchema,
  codes: [],
});
