/**
 * The settings of room polls (`docs/specs/005-room-polls.md`, "Settings"): an
 * optional key on the server's config, `polls`, that falls back to the spec's
 * starting values here.
 *
 * Owns: the starting values and the range each setting must be in.
 */

import {
  MAX_POLL_ANSWERS_TRANSPORT,
  MAX_POLL_TEXT_TRANSPORT_LENGTH,
  type PollLimits,
} from "@proximity/shared/protocol";
import { MAX_DELAY_MS } from "../clock.ts";
import { ConfigError } from "../config.ts";

/** The poll settings: what the app is told (`PollLimits`), and `count_delay`, the most delay before a changed count is told. */
export interface PollConfig extends PollLimits {
  readonly countDelayMs: number;
}

/** The spec's starting values. */
export const STARTING_POLL_CONFIG: PollConfig = Object.freeze({
  maxOptions: 4,
  maxOpenPolls: 3,
  pollLengthMs: 5 * 60_000,
  questionMax: 120,
  answerMax: 40,
  countDelayMs: 2_000,
});

/** The fewest answers a poll has (spec 005, rule 1), so the least `max_options` can be. */
export const MIN_POLL_ANSWERS = 2;

function wholeIn(name: string, value: number, low: number, high: number) {
  if (!Number.isInteger(value) || value < low || value > high) {
    throw new ConfigError(
      `The poll setting ${name} must be a whole number from ${String(low)} to ${String(high)} (got ${String(value)}).`,
    );
  }
}

/**
 * Checks the poll settings before the feature starts.
 *
 * @throws ConfigError naming the first setting outside its range: a length or
 *   a count above the protocol's transport bound would turn a text the setting
 *   allows into `INVALID_PAYLOAD`.
 */
export function checkPollConfig(config: PollConfig): void {
  wholeIn(
    "maxOptions",
    config.maxOptions,
    MIN_POLL_ANSWERS,
    MAX_POLL_ANSWERS_TRANSPORT,
  );
  wholeIn("maxOpenPolls", config.maxOpenPolls, 1, 1_000);
  wholeIn("pollLengthMs", config.pollLengthMs, 1, MAX_DELAY_MS);
  wholeIn("questionMax", config.questionMax, 1, MAX_POLL_TEXT_TRANSPORT_LENGTH);
  wholeIn("answerMax", config.answerMax, 1, MAX_POLL_TEXT_TRANSPORT_LENGTH);
  wholeIn("countDelayMs", config.countDelayMs, 0, MAX_DELAY_MS);
}
