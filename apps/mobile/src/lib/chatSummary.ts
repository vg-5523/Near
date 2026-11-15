/**
 * What the chat screen says about the position report and about the reader's
 * room, as wording codes: which sentence goes with each report status, and
 * which sentence, if any, stands in for the room.
 *
 * A reader whose reading was set aside as too rough is never told that nobody
 * is near (`docs/specs/008-rough-positions.md`, "Must not happen"): with no
 * room, they read that their room is not known, as on first opening with a
 * rough reading.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { ReportStatus } from "./positionKeeper";

/** The wording code of a report status's sentence. */
export type ReportSentence =
  | "report.starting"
  | "report.permissionRefused"
  | "report.unavailable"
  | "report.tooRough"
  | "report.needsPrecise"
  | "report.notDelivered"
  | "report.refused"
  | "report.notConfigured";

/** The sentence for the last report. Returns `null` when it went well, or when the connection's own line says why nothing can be sent. */
export function reportSentence(status: ReportStatus): ReportSentence | null {
  switch (status.kind) {
    case "reported":
    case "stopped":
      return null;
    case "starting":
      return "report.starting";
    case "permissionRefused":
      return "report.permissionRefused";
    case "unavailable":
      return "report.unavailable";
    case "tooRough":
      return "report.tooRough";
    case "needsPrecise":
      return "report.needsPrecise";
    case "notDelivered":
      return "report.notDelivered";
    case "refused":
      return "report.refused";
    case "notConfigured":
      return "report.notConfigured";
  }
}

/** What stands for the reader's room: a sentence, or the room itself. */
export type RoomSummary<R> =
  | {
      readonly kind: "sentence";
      readonly code: "chat.waiting" | "chat.unknownRoom" | "chat.noRoom";
    }
  | { readonly kind: "room"; readonly room: R };

/** Whether a report is on its way, or can still go, so that a room state may come. */
function isRoomStateComing(status: ReportStatus): boolean {
  return (
    status.kind === "starting" ||
    status.kind === "reported" ||
    status.kind === "notDelivered"
  );
}

/** Whether the last reading was set aside as too rough. */
function isRough(status: ReportStatus): boolean {
  return status.kind === "tooRough" || status.kind === "needsPrecise";
}

/**
 * What stands for the reader's room. With no room state yet: "waiting" while
 * one may come, else "not known". With a room state and no room: "no room",
 * except after a reading too rough to use, when it is "not known".
 */
export function roomSummary<R>(input: {
  readonly roomState: { readonly room: R | null } | null;
  readonly status: ReportStatus;
  /** Whether the connection is replaced or stopped. */
  readonly isStopped: boolean;
}): RoomSummary<R> {
  const { roomState, status } = input;
  if (roomState === null) {
    return {
      kind: "sentence",
      code:
        !input.isStopped && isRoomStateComing(status)
          ? "chat.waiting"
          : "chat.unknownRoom",
    };
  }
  if (roomState.room === null) {
    return {
      kind: "sentence",
      code: isRough(status) ? "chat.unknownRoom" : "chat.noRoom",
    };
  }
  return { kind: "room", room: roomState.room };
}
