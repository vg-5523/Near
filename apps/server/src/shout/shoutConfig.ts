/**
 * The check of the settings of Shout (`docs/specs/012-shout.md`,
 * "Settings"), which are the optional key `shout` of the server's config.
 *
 * Owns: the range each setting must be in.
 */

import { MAX_SHOUT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import { MAX_DELAY_MS } from "../clock.ts";
import { ConfigError, type ShoutConfig } from "../config.ts";

/** The farthest a shout may be set to reach: past it the word "near" means nothing. */
const MAX_RADIUS_M = 100_000;

/** The highest room limit: the server keeps that many times for each room. */
const MAX_ROOM_LIMIT = 1_000;

/**
 * Checks Shout's settings before the feature starts.
 *
 * @throws ConfigError naming the first setting outside its range.
 */
export function checkShoutConfig(config: ShoutConfig): void {
  const ranges: readonly (readonly [keyof ShoutConfig, number])[] = [
    ["radiusM", MAX_RADIUS_M],
    ["lifeMs", MAX_DELAY_MS],
    ["cooldownMs", MAX_DELAY_MS],
    ["maxLength", MAX_SHOUT_TRANSPORT_LENGTH],
    ["roomLimit", MAX_ROOM_LIMIT],
    ["roomWindowMs", MAX_DELAY_MS],
  ];
  for (const [name, high] of ranges) {
    const value = config[name];
    if (!Number.isInteger(value) || value < 1 || value > high) {
      throw new ConfigError(
        `The shout setting ${name} must be a whole number from 1 to ${String(high)} (got ${String(value)}).`,
      );
    }
  }
}
