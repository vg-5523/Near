/**
 * The handler index: every feature the server runs, one line each, in the
 * order their hooks run.
 *
 * Extend: add the feature's handler file, which exports one `FeatureFactory`,
 * import it, and add it to `FEATURES` on one line.
 */

import type { FeatureFactory } from "../feature.ts";
import { lightFeature } from "./light.ts";
import { pollsFeature } from "./polls.ts";
import { pulseFeature } from "./pulse.ts";
import { reactionsFeature } from "./reactions.ts";
import { roomsFeature } from "./rooms.ts";
import { shoutFeature } from "./shout.ts";
import { voiceFeature } from "./voice.ts";
import { wavesFeature } from "./waves.ts";

/** Every feature, in the order their hooks run. */
export const FEATURES: readonly FeatureFactory[] = [
  roomsFeature,
  pollsFeature,
  voiceFeature,
  shoutFeature,
  reactionsFeature,
  wavesFeature,
  pulseFeature,
  lightFeature,
];
