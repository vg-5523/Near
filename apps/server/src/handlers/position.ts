/**
 * The position feature's handler: acknowledges each report with the time the
 * server received it.
 *
 * It stores nothing. Holding reports belongs to the feature that forms rooms.
 */

import { positionReport } from "@proximity/shared/protocol";
import { handle, type Feature } from "../feature.ts";

/** Answers `position:report`. */
export const positionFeature: Feature = {
  name: "position",
  requests: [
    handle(positionReport, (context) => {
      context.log.info("position report received", {
        connectionId: context.connectionId,
      });
      return { ok: true, data: { receivedAtMs: context.clock.now() } };
    }),
  ],
};
