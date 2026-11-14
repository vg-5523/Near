/**
 * The position feature's handler: acknowledges each report with the time the
 * server received it.
 *
 * It stores nothing. Holding reports belongs to the feature that forms rooms.
 */

import { positionReport } from "@proximity/shared/protocol";
import { handle, type FeatureFactory } from "../feature.ts";

/** Answers `position:report`. */
export const positionFeature: FeatureFactory = () => ({
  name: "position",
  requests: [
    handle(positionReport, (context) => {
      context.log.debug("position report received");
      return { ok: true, data: { receivedAtMs: context.clock.now() } };
    }),
  ],
});
