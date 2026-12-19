/**
 * Where a message stands in the conversation as the room page draws it: the
 * first brick of its sender's run, with their figure and name, or under one;
 * and the time shown over it or in the gap before it.
 *
 * A voice note runs to the edge of the phone, so it stands as a run of its
 * own, and the message after it begins another.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { TranscriptRow } from "./transcriptRows";

/** How one row of the conversation stands among the others. */
export interface BrickPlace {
  /** Whether a message shows who sent it. */
  readonly isHead: boolean;
  /** The time to show with the row, by the server's clock; `null` for none. */
  readonly timeAtMs: number | null;
}

/** Whether `row` is a voice note. */
function isVoice(row: TranscriptRow | undefined): boolean {
  return row?.kind === "message" && row.voicePhase !== null;
}

/** Whether `row` is a break in the conversation, which shows the time of the message after it. */
function isGap(row: TranscriptRow | undefined): boolean {
  return row?.kind === "silence" || row?.kind === "notHeard";
}

/** How the row at `index` of `rows` stands. */
export function brickPlace(
  rows: readonly TranscriptRow[],
  index: number,
): BrickPlace {
  const row = rows[index];
  const before = rows[index - 1];
  if (row?.kind !== "message") {
    const next = rows[index + 1];
    return {
      isHead: false,
      timeAtMs: isGap(row) && next?.kind === "message" ? next.sentAtMs : null,
    };
  }
  return {
    isHead: row.isHead || isVoice(row) || isVoice(before),
    timeAtMs: row.isTimeShown && !isGap(before) ? row.sentAtMs : null,
  };
}
