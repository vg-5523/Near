/**
 * The room page when the reader has no room: which of its states stands,
 * its sentences' codes, the connection's line under them and its key; and
 * the one sentence the connection is told with, on this page and on the
 * strip over a room's conversation (`standing.ts`).
 *
 * What stands in for the room is `roomSummary`'s, and a report's words are
 * `reportSentence`'s (`chatSummary.ts`): a reading too rough to use is never
 * told as "nobody is near". This maps their answer and the report's kind to
 * the page's states: refused permission and needs precise location stand
 * with "refused", no position and too rough with "no position", nobody near
 * with its own state, and everything else in looking's frame. No sentence
 * the plain chat page says is lost: the report's sentence stands on every
 * page with no room that has one, but "finding your position" beside nobody
 * near.
 *
 * The refused page, for refused permission and for needs precise location,
 * has one key slot: "Open settings" where the platform can open the phone's
 * settings, else "Try again" in a browser, which runs one report that may
 * ask, and is off while that report is on its way. In a browser its words
 * say to allow location for the site, then press Try again.
 *
 * Owns: the page with no room, and the connection's sentence.
 * Extend: a new kind of report or state of the connection fails to compile
 * here until it is given its page or its sentence.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { reportSentence, type ReportSentence } from "./chatSummary";
import type { ReportStatus } from "./positionKeeper";
import type { ConnectionState } from "./socketClient";
import type { StateSquareKind } from "./transcriptRows";

/** Which page with no room stands: each has its own mark on the reader's thread. */
export type BeforeRoomState =
  "looking" | "noPosition" | "refused" | "nobodyNear";

/** The code of a sentence on a page with no room. */
export type BeforeRoomSentence =
  | ReportSentence
  | "chat.waiting"
  | "chat.unknownRoom"
  | "chat.noRoom"
  | "report.permissionRefusedInBrowser"
  | "report.needsPreciseInBrowser";

/** The code of the sentence the connection is told with. */
export type ConnectionSentence =
  | "connection.connected"
  | "connection.reconnecting"
  | "connection.offline"
  | "connection.busy"
  | "connection.replaced"
  | "connection.stopped"
  | "connection.notConfigured";

/** The connection's line under a page's sentences, with its state square. */
export interface ConnectionLine {
  readonly sentence: ConnectionSentence;
  readonly square: StateSquareKind;
}

/**
 * The key in the refused page's one key slot, named as the callback it
 * calls; `askingLocationAgain` is Try again, off while its report is on its way.
 */
export type BeforeRoomKey =
  "openSettings" | "askLocationAgain" | "askingLocationAgain";

/** A page with no room. */
export interface BeforeRoomPart {
  readonly state: BeforeRoomState;
  /** The words beside the mark. */
  readonly headline: BeforeRoomSentence;
  /** A second sentence under them; `null` when there is none. */
  readonly sub: BeforeRoomSentence | null;
  /** The connection's line; `null` when it says nothing. */
  readonly connection: ConnectionLine | null;
  readonly key: BeforeRoomKey | null;
}

/** The sentence a connection in `state` is told with; `null` is the app with no server. */
export function connectionSentence(
  state: ConnectionState | null,
): ConnectionSentence {
  if (state === null) {
    return "connection.notConfigured";
  }
  switch (state) {
    case "connected":
      return "connection.connected";
    case "reconnecting":
      return "connection.reconnecting";
    case "offline":
      return "connection.offline";
    case "busy":
      return "connection.busy";
    case "replaced":
      return "connection.replaced";
    case "stopped":
      return "connection.stopped";
  }
}

/** The state square beside the connection's line: sent while connected, on its way while reconnecting, may not have arrived while anything else is wrong. */
function connectionSquare(state: ConnectionState | null): StateSquareKind {
  if (state === null) {
    return "notDelivered";
  }
  switch (state) {
    case "connected":
      return "sent";
    case "reconnecting":
      return "pending";
    case "offline":
    case "busy":
    case "replaced":
    case "stopped":
      return "notDelivered";
  }
}

/** The connection's line on a page with no room: what is wrong with it, or "connected" while the first report is on its way. */
function connectionLine(
  connectionState: ConnectionState | null,
  isFirstReport: boolean,
): ConnectionLine | null {
  if (connectionState === "connected" && !isFirstReport) {
    return null;
  }
  return {
    sentence: connectionSentence(connectionState),
    square: connectionSquare(connectionState),
  };
}

/** A page with no room whose words are the report's own sentence. */
function reportPage(
  state: "noPosition" | "refused",
  headline: BeforeRoomSentence,
  key: BeforeRoomKey | null,
): Omit<BeforeRoomPart, "connection"> {
  return { state, headline, sub: null, key };
}

/** The looking page: the report's sentence over the room's, or the room's alone. */
function lookingPage(
  report: ReportSentence | null,
  room: "chat.waiting" | "chat.unknownRoom",
): Omit<BeforeRoomPart, "connection"> {
  return report === null
    ? { state: "looking", headline: room, sub: null, key: null }
    : { state: "looking", headline: report, sub: room, key: null };
}

/** Nobody near: the room's sentence, over the report's when it has one but "finding your position", which a room state has already answered. */
function nobodyNearPage(
  report: ReportSentence | null,
): Omit<BeforeRoomPart, "connection"> {
  return {
    state: "nobodyNear",
    headline: "chat.noRoom",
    sub: report === "report.starting" ? null : report,
    key: null,
  };
}

/**
 * The page when the reader's room is not known, by the last report: refused
 * permission and needs precise location stand with "refused", no position
 * and too rough with "no position", and anything else in looking's frame.
 */
function unknownRoomPage(
  status: ReportStatus,
  key: BeforeRoomKey | null,
): Omit<BeforeRoomPart, "connection"> {
  const isAskingInBrowser =
    key === "askLocationAgain" || key === "askingLocationAgain";
  switch (status.kind) {
    case "permissionRefused":
      return reportPage(
        "refused",
        isAskingInBrowser
          ? "report.permissionRefusedInBrowser"
          : "report.permissionRefused",
        key,
      );
    case "needsPrecise":
      return reportPage(
        "refused",
        isAskingInBrowser
          ? "report.needsPreciseInBrowser"
          : "report.needsPrecise",
        key,
      );
    case "unavailable":
      return reportPage("noPosition", "report.unavailable", null);
    case "tooRough":
      return reportPage("noPosition", "report.tooRough", null);
    case "starting":
    case "reported":
    case "notDelivered":
    case "refused":
    case "notConfigured":
    case "stopped":
      return lookingPage(reportSentence(status), "chat.unknownRoom");
  }
}

/** The refused page's key: Open settings where it can open, else Try again where it can ask, off while it asks. */
function refusedKey(input: {
  readonly canOpenSettings: boolean;
  readonly canAskLocationAgain: boolean;
  readonly isAskingLocationAgain: boolean;
}): BeforeRoomKey | null {
  if (input.canOpenSettings) {
    return "openSettings";
  }
  if (!input.canAskLocationAgain) {
    return null;
  }
  return input.isAskingLocationAgain
    ? "askingLocationAgain"
    : "askLocationAgain";
}

/** The page with no room, for what stands in for the room (`roomSummary`'s sentence) and the last report. */
export function beforeRoomOf(input: {
  readonly summary: "chat.waiting" | "chat.unknownRoom" | "chat.noRoom";
  readonly reportStatus: ReportStatus;
  /** The connection's state; `null` when the app has no server. */
  readonly connectionState: ConnectionState | null;
  /** Whether this platform can open the phone's settings for the app. */
  readonly canOpenSettings: boolean;
  /** Whether this platform asks again by a press on the refused page: the web build. */
  readonly canAskLocationAgain: boolean;
  /** Whether a report that press started is on its way. */
  readonly isAskingLocationAgain: boolean;
}): BeforeRoomPart {
  const { summary, reportStatus } = input;
  const key = refusedKey(input);
  let page: Omit<BeforeRoomPart, "connection">;
  switch (summary) {
    case "chat.noRoom":
      page = nobodyNearPage(reportSentence(reportStatus));
      break;
    case "chat.waiting":
      page = lookingPage(reportSentence(reportStatus), summary);
      break;
    case "chat.unknownRoom":
      page = unknownRoomPage(reportStatus, key);
      break;
  }
  return {
    ...page,
    connection: connectionLine(
      input.connectionState,
      page.state !== "nobodyNear" && reportStatus.kind === "starting",
    ),
  };
}
