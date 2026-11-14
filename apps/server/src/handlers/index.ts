/**
 * The handler index: every feature the server runs, one line each, in the
 * order their hooks run.
 *
 * Extend: add the feature's handler file, which exports one `FeatureFactory`,
 * import it, and add it to `FEATURES` on one line.
 */

import type { FeatureFactory } from "../feature.ts";
import { positionFeature } from "./position.ts";

/** Every feature, in the order their hooks run. */
export const FEATURES: readonly FeatureFactory[] = [positionFeature];
