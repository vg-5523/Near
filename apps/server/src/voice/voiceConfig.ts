/**
 * The check of the settings of voice memos (`docs/specs/009-voice-memos.md`,
 * "Settings"), which are the optional key `voice` of the server's config.
 *
 * Owns: the range each setting must be in.
 */

import { MAX_VOICE_TRANSPORT_BYTES } from "@proximity/shared/protocol";
import { MAX_DELAY_MS } from "../clock.ts";
import { ConfigError, type VoiceConfig } from "../config.ts";

/** The highest send limit: the server keeps that many times for each person who sends. */
const MAX_SEND_LIMIT = 1_000;

/**
 * Checks the voice memo settings before the feature starts.
 *
 * @throws ConfigError naming the first setting outside its range.
 */
export function checkVoiceConfig(config: VoiceConfig): void {
  const ranges: readonly (readonly [keyof VoiceConfig, number])[] = [
    ["maxDurationMs", MAX_DELAY_MS],
    ["sendLimit", MAX_SEND_LIMIT],
    ["sendWindowMs", MAX_DELAY_MS],
    ["playableMs", MAX_DELAY_MS],
    ["maxBytes", MAX_VOICE_TRANSPORT_BYTES],
    ["maxTotalBytes", Number.MAX_SAFE_INTEGER],
    ["uploadMs", MAX_DELAY_MS],
  ];
  for (const [name, high] of ranges) {
    const value = config[name];
    if (!Number.isInteger(value) || value < 1 || value > high) {
      throw new ConfigError(
        `The voice memo setting ${name} must be a whole number from 1 to ${String(high)} (got ${String(value)}).`,
      );
    }
  }
}
