/**
 * Where the reader stands with the app on the room page, when it is not
 * simply fine: the strip over the conversation, its tone, its sentence's code
 * and its key.
 *
 * The connection speaks first: with no server, replaced or stopped the strip
 * is in danger; offline it warns; reconnecting it is quiet. Only while
 * connected does the last position report speak, quietly, and only when it
 * has something to say (`reportSentence`). Connected with nothing to say,
 * there is no strip: the page says "connected" by saying nothing.
 *
 * Owns: which strip stands, and in which tone.
 * Extend: a key on the strip is an action the shell's callbacks carry; it is
 * given here only once something stands behind it.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { connectionSentence, type ConnectionSentence } from "./beforeRoomPage";
import { reportSentence, type ReportSentence } from "./chatSummary";
import type { ReportStatus } from "./positionKeeper";
import type { ConnectionState } from "./socketClient";
import type { StateSquareKind } from "./transcriptRows";

/** How loudly the strip speaks. */
export type StripTone = "quiet" | "warning" | "danger";

/** The code of the strip's sentence: the connection's while it is not connected, the report's while it is. */
export type StripSentence = ConnectionSentence | ReportSentence;

/** A key on the strip, named as the callback it calls. */
export type StripAction = "connectHere";

/** The strip over the conversation. */
export interface Standing {
  readonly tone: StripTone;
  /** The state square beside the sentence. */
  readonly square: StateSquareKind;
  readonly sentence: StripSentence;
  /** Its key; `null` when it has none. */
  readonly action: StripAction | null;
}

/** The state square a strip of `tone` wears. */
function squareOf(tone: StripTone): StateSquareKind {
  switch (tone) {
    case "quiet":
      return "pending";
    case "warning":
      return "notDelivered";
    case "danger":
      return "refused";
  }
}

/** How loudly the strip speaks for a connection in `state`, when it is not connected; `null` is the app with no server. */
function toneOf(
  state: Exclude<ConnectionState, "connected"> | null,
): StripTone {
  if (state === null) {
    return "danger";
  }
  switch (state) {
    case "replaced":
    case "stopped":
      return "danger";
    case "offline":
      return "warning";
    case "reconnecting":
      return "quiet";
  }
}

function strip(tone: StripTone, sentence: StripSentence): Standing {
  return { tone, square: squareOf(tone), sentence, action: null };
}

/**
 * The strip for a connection in `connectionState` and a last report of
 * `reportStatus`. Returns `null` when connected and the report has nothing
 * to say.
 */
export function standingOf(input: {
  /** The connection's state; `null` when the app has no server. */
  readonly connectionState: ConnectionState | null;
  readonly reportStatus: ReportStatus;
}): Standing | null {
  const state = input.connectionState;
  if (state === "connected") {
    const report = reportSentence(input.reportStatus);
    return report === null ? null : strip("quiet", report);
  }
  return strip(toneOf(state), connectionSentence(state));
}
