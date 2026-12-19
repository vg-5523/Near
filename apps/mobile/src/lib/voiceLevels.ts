/**
 * How loud a voice memo is, from the phone's decibels to the bars of its
 * waveform (`docs/specs/009-voice-memos.md`).
 *
 * A level is a whole number from 0, quiet, to `VOICE_BAR_MAX`. The recorder
 * takes one every `LEVEL_EVERY_MS`; a memo carries `VOICE_BARS` of them,
 * however long it is.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { VOICE_BARS, VOICE_BAR_MAX } from "@proximity/shared/protocol";

/** How often the recorder takes a level. */
export const LEVEL_EVERY_MS = 100;

/** The decibels of a quiet room, drawn as 0. Full scale is 0 dB. */
const QUIET_DB = -50;

/** The decibels of a voice close to the phone, drawn as the tallest bar. */
const LOUD_DB = -8;

/** How long before its end a memo is played from at the latest, so that a press on the last bar still plays to an end. */
const LAST_MS = 250;

/** The level of a reading in decibels; 0 when the phone gave none. */
export function levelOf(decibels: number | undefined): number {
  if (decibels === undefined || Number.isNaN(decibels)) {
    return 0;
  }
  const share = (decibels - QUIET_DB) / (LOUD_DB - QUIET_DB);
  return Math.round(Math.min(1, Math.max(0, share)) * VOICE_BAR_MAX);
}

/** The waveform of a recording: its levels, oldest first, in `VOICE_BARS` equal parts, each as loud as its loudest. */
export function barsOf(levels: readonly number[]): readonly number[] {
  return Array.from({ length: VOICE_BARS }, (_, bar) => {
    const from = Math.floor((bar * levels.length) / VOICE_BARS);
    const to = Math.ceil(((bar + 1) * levels.length) / VOICE_BARS);
    return Math.max(0, ...levels.slice(from, to));
  });
}

/** How many of a waveform's bars have been played at `positionMs`. */
export function playedBars(positionMs: number, durationMs: number): number {
  const share = Math.min(1, Math.max(0, positionMs / durationMs));
  return Math.round(share * VOICE_BARS);
}

/** The place in a memo that is drawn `x` from the left of its waveform, `width` wide. */
export function pressedMs(
  x: number,
  width: number,
  durationMs: number,
): number {
  if (width <= 0) {
    return 0;
  }
  const latest = Math.max(0, durationMs - LAST_MS);
  return Math.min(latest, Math.max(0, (x / width) * durationMs));
}
