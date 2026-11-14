/**
 * Every sentence a person reads in the app, each under a typed code.
 *
 * The server never sends a sentence: it sends codes, and this module turns them
 * into words. A screen writes `say("connection.offline")`, never a sentence of
 * its own, so all wording can be read and changed here.
 *
 * Times, positions and distances are written here too, by `format.ts`, since
 * how a number reads is wording.
 *
 * Owns: the app's wording.
 *
 * Extend: add a code and its sentence to `SENTENCES`. A sentence that takes
 * values is a function of them.
 */

import type { Position } from "@proximity/shared";
import {
  REACH_CAP_M,
  REPORT_INTERVAL_MS,
  type Whoami,
} from "@proximity/shared/protocol";
import type { AddressParams } from "./lib/addressParams";
import { formatDistance, formatPosition, formatTime } from "./lib/format";
import type { MadeUpPosition } from "./lib/positionSource";
import type {
  DeviceAccuracy,
  DeviceAttempt,
  Probe,
  RecordedFix,
} from "./lib/positionDiagnostics";

/**
 * How far the room reaches from the reader, framed as the room's size and not
 * as any one member's distance; nothing with no number. A number at the cap
 * means that far or more.
 */
function roomReach(reachM: number | null): string {
  if (reachM === null) {
    return "";
  }
  if (reachM >= REACH_CAP_M) {
    return ` that reaches ${formatDistance(REACH_CAP_M)} or more from you,`;
  }
  return ` that reaches about ${formatDistance(reachM)} from you,`;
}

// DIAG(android-position) begins: how the record of device readings reads.

const ACCURACY_NAMES: Readonly<Record<DeviceAccuracy, string>> = {
  balanced: "Balanced",
  high: "High",
  highest: "Highest",
  bestForNavigation: "Best for navigation",
};

const MS_PER_S = 1_000;

function diagDuration(ms: number): string {
  return ms < MS_PER_S
    ? `${String(Math.round(ms))} ms`
    : `${(ms / MS_PER_S).toFixed(1)} s`;
}

function diagYesNo(value: boolean | null, platform: string): string {
  if (value === null) {
    return platform === "web" ? "does not apply on the web" : "not given";
  }
  return value ? "yes" : "no";
}

function diagFailed(probe: {
  readonly code: string | null;
  readonly message: string;
}): string {
  return `failed: ${probe.code === null ? "" : `code ${probe.code}, `}"${probe.message}"`;
}

function diagProbe<T>(probe: Probe<T>, words: (value: T) => string): string {
  switch (probe.kind) {
    case "waiting":
      return "no answer yet";
    case "failed":
      return diagFailed(probe);
    case "read":
      return words(probe.value);
  }
}

function diagFix(fix: RecordedFix, platform: string): string {
  const accuracy =
    fix.accuracyM === null
      ? "no accuracy figure"
      : `accuracy ${fix.accuracyM.toFixed(1)} m`;
  const age =
    fix.ageMs < 0
      ? `${diagDuration(-fix.ageMs)} in the future by this device's clock`
      : `${diagDuration(fix.ageMs)} old`;
  return `${formatPosition(fix.position)}, ${accuracy}, ${age}, mocked: ${diagYesNo(fix.isMocked, platform)}`;
}

function diagEnded(attempt: DeviceAttempt): string {
  const { outcome, endedAfterMs } = attempt;
  const after =
    endedAfterMs === null ? "" : ` after ${diagDuration(endedAfterMs)}`;
  switch (outcome.kind) {
    case "waiting":
      return "Ended: not yet, no answer from the library";
    case "error":
      return `Ended${after} with an error: ${outcome.code === null ? "no code" : `code ${outcome.code}`}, "${outcome.message}"`;
    case "reading":
      return `Ended${after} with a reading: ${diagFix(outcome.fix, attempt.platform)}`;
  }
}

// DIAG(android-position) ends.

/** What follows the reader's own name, on their messages and in the member list. */
const READER_MARK = " (you)";

const SENTENCES = {
  "app.loading": () => "Starting…",
  "app.crashed": () => "Something in the app failed. The details are below.",
  "app.retry": () => "Try again",

  "connection.connected": () => "Connected to the server.",
  "connection.reconnecting": () => "Connecting to the server…",
  "connection.offline": () =>
    "No connection to the server. The app keeps trying.",
  "connection.replaced": () =>
    "This user is open somewhere else, in another tab or on another device. Reload the app to use it here.",
  "connection.stopped": () =>
    "The server closed the connection. Reload the app to connect again.",
  "connection.notConfigured": () =>
    "The app does not know where its server is.",

  "notConfigured.NO_PORT": () => "No server port was given to the app.",
  "notConfigured.BAD_PORT": () =>
    "The server port given to the app is not valid.",
  "notConfigured.NO_HOST": () =>
    "The app could not tell which machine it was loaded from.",
  "notConfigured.BAD_URL": () =>
    "The server address given to the app is not a web address.",

  "override.on": (values: {
    position: Position;
    source: "address" | "saved";
  }) =>
    `Made-up position in use (${values.source === "address" ? "from the page address" : "saved on this device"}): ${formatPosition(values.position)}`,

  "chat.title": () => "Proximity chat",
  "chat.debug": () => "Debug",
  "chat.waiting": () => "Finding out which room you are in…",
  "chat.unknownRoom": () =>
    "Which room you are in is not known: the app has not been able to report your position.",
  "chat.noRoom": () =>
    "You are not in a room. A room forms when someone else with the app is near you.",
  "chat.room": (values: {
    beganAtMs: number;
    memberCount: number;
    reachM: number | null;
  }) =>
    `In a room of ${String(values.memberCount)}${roomReach(values.reachM)} since ${formatTime(values.beganAtMs)}.`,
  "chat.member": (values: {
    nickname: string;
    isReader: boolean;
    isAway: boolean;
  }) =>
    `${values.nickname}${values.isReader ? READER_MARK : ""}${values.isAway ? " (away)" : ""}`,
  "chat.noMessages": () =>
    "No messages yet. Only messages sent while you are in this room appear here.",
  "chat.from": (values: {
    nickname: string;
    sentAtMs: number;
    isOwn: boolean;
  }) =>
    `${values.nickname}${values.isOwn ? READER_MARK : ""} · ${formatTime(values.sentAtMs)}`,
  "chat.pending": () => "Sending…",
  "chat.sent": () => "Sent.",
  "chat.notDelivered": () =>
    "The server did not answer in time. The message may or may not have been delivered.",
  "chat.refused.NO_ROOM": () => "Not sent: you are not in a room.",
  "chat.refused.WRONG_ROOM": () =>
    "Not sent: your room changed before the message arrived.",
  "chat.refused.EMPTY": () => "Not sent: the message is empty.",
  "chat.refused.TOO_LONG": () => "Not sent: the message is too long.",
  "chat.refused.INVALID_PAYLOAD": () =>
    "Not sent: the server refused the message as malformed.",
  "chat.refused.INTERNAL": () =>
    "Not sent: the server failed while handling the message.",
  "chat.refused.UNKNOWN_REQUEST": () =>
    "Not sent: the app and the server are different versions.",
  "chat.you": (values: { nickname: string }) =>
    `Your nickname in this room: ${values.nickname}`,
  "chat.another": () => "Another nickname",
  "chat.another.NO_ROOM": () => "No new nickname: you are not in a room.",
  "chat.another.WRONG_ROOM": () =>
    "No new nickname: your room changed before the request arrived.",
  "chat.another.NO_MORE": () =>
    "No new nickname: you have changed it as many times as one room allows.",
  "chat.another.INVALID_PAYLOAD": () =>
    "No new nickname: the server refused the request as malformed.",
  "chat.another.INTERNAL": () =>
    "No new nickname: the server failed while handling the request.",
  "chat.another.UNKNOWN_REQUEST": () =>
    "No new nickname: the app and the server are different versions.",
  "chat.another.notDelivered": () =>
    "The server did not answer in time. Your nickname may or may not have changed.",
  "chat.composer": () => "Message",
  "chat.send": () => "Send",

  "report.starting": () => "Finding your position…",
  "report.refused": () =>
    "The server refused the position report. The app and the server may be different versions.",
  "report.notDelivered": () =>
    "The server did not answer the last position report in time. The app keeps trying.",
  "report.permissionRefused": () =>
    "Location permission was refused, so there is no position to report. Set a made-up position on the debug screen.",
  "report.unavailable": () =>
    "The device could not find its position. The app tries again by itself; a made-up position can be set on the debug screen.",
  "report.notConfigured": () =>
    "There is no server to report to: the app does not know where its server is.",

  "cussFilter.state": (values: { isOn: boolean }) =>
    values.isOn
      ? "Listed swear words are hidden in what you read. Only what you see changes."
      : "Listed swear words are shown in what you read.",
  "cussFilter.toggle": (values: { isOn: boolean }) =>
    values.isOn ? "Show them" : "Hide them",
  "cussFilter.saveFailed": () =>
    "This choice could not be saved, so it will be forgotten when the app closes.",

  "debug.title": () => "Debug",
  "debug.section.bundle": () => "This bundle",
  "debug.section.server": () => "The server",
  "debug.section.user": () => "This user",
  "debug.section.position": () => "Position",
  "debug.worktree": () => "Worktree",
  "debug.slot": () => "Slot",
  "debug.branch": () => "Branch",
  "debug.serverAddress": () => "Server address",
  "debug.addressSource": () => "Address from",
  "debug.hostProperty": () => "Host read from",
  "debug.hostRaw": () => "Host value",
  "debug.whoami": () => "Server says",
  "debug.whoamiLoading": () => "Asking the server…",
  "debug.whoamiFailed": () => "The server did not answer.",
  "debug.lastWelcome": () => "Last welcome",
  "debug.connection": () => "Connection",
  "debug.userId": () => "User id",
  "debug.userIdSource": () => "User id from",
  "debug.positionSource": () => "Position in use",
  "debug.addressParams": () => "Page address gave",
  "debug.addressIgnored": () => "Ignored",
  "debug.savedPosition": () => "Saved made-up position",
  "debug.lat": () => "Latitude",
  "debug.lng": () => "Longitude",
  "debug.save": () => "Save made-up position",
  "debug.clear": () => "Clear saved position",
  "debug.invalidPosition": () =>
    "Latitude must be from -90 to 90 and longitude from -180 to 180.",
  "debug.saveFailed": () =>
    "The position is in use but could not be stored on this device.",
  "debug.clearFailed": () =>
    "The saved position is no longer used but could not be removed from this device.",
  "debug.back": () => "Back",
  "debug.whoamiAnswer": (whoami: Whoami) =>
    `worktree ${whoami.worktree ?? "unknown"}, slot ${whoami.slot === null ? "none" : String(whoami.slot)}, branch ${whoami.branch ?? "unknown"}, commit ${whoami.commit?.slice(0, 12) ?? "unknown"}${whoami.isDirty === true ? " with uncommitted changes" : ""}, process ${String(whoami.pid)}, started ${formatTime(whoami.startedAtMs)}`,
  "debug.welcomeAt": (values: { serverTimeMs: number; receivedAtMs: number }) =>
    `${formatTime(values.receivedAtMs)} (server time ${formatTime(values.serverTimeMs)})`,
  "debug.positionInUse": (values: { madeUp: MadeUpPosition | null }) =>
    values.madeUp === null
      ? "the device's own position"
      : `made up, ${values.madeUp.source === "address" ? "from the page address" : "saved on this device"}: ${formatPosition(values.madeUp.position)}`,
  "debug.addressParamsValue": (params: AddressParams) =>
    params.userId === null && params.position === null
      ? "nothing"
      : [
          params.userId === null ? null : `user ${params.userId}`,
          params.position === null
            ? null
            : `position ${formatPosition(params.position)}`,
        ]
          .filter((part) => part !== null)
          .join(", "),
  "debug.ignoredValue": (params: AddressParams) =>
    params.ignored
      .map(
        (item) =>
          `${item.name}=${item.value} (${item.reason === "INVALID" ? "not valid" : "given without the other coordinate"})`,
      )
      .join(", "),
  "debug.positionValue": (values: { position: Position }) =>
    formatPosition(values.position),
  "debug.none": () => "none",

  // DIAG(android-position) begins: the debug screen's record of device readings.
  "debug.section.deviceReadings": () => "Device position readings (diagnostic)",
  "debug.diag.intro": () =>
    "Each attempt to read this device's own position, newest first. The device is read when the chat screen opens, when the app comes back to the front, when the connection returns and every " +
    `${String(REPORT_INTERVAL_MS / MS_PER_S)} s, and only while no made-up position is in use.`,
  "debug.diag.webNote": () =>
    "On the web the browser answers. The accuracy choice there only turns the browser's high accuracy off (Balanced) or on (any sharper choice). The Android permission detail, the providers, the settings dialog and the mocked flag do not apply, and the last known position is only one this page already read.",
  "debug.diag.accuracy": () =>
    "Accuracy the app asks for, until the app is closed",
  "debug.diag.accuracyOption": (values: {
    accuracy: DeviceAccuracy;
    isDefault: boolean;
    isChosen: boolean;
  }) =>
    `${ACCURACY_NAMES[values.accuracy]}${values.isDefault ? " (the app's setting)" : ""}${values.isChosen ? ": in use" : ""}`,
  "debug.diag.noAttempt": () => "No attempt yet.",
  "debug.diag.heading": (values: { attempt: DeviceAttempt }) =>
    `Attempt ${String(values.attempt.id)}, at ${formatTime(values.attempt.startedAtMs)}, on ${values.attempt.platform}`,
  "debug.diag.asked": (values: { attempt: DeviceAttempt }) =>
    `Asked: ${values.attempt.call}, accuracy ${ACCURACY_NAMES[values.attempt.accuracy]} (the library's value ${values.attempt.accuracyValue}), settings dialog may show: ${values.attempt.mayShowUserSettingsDialog ? "yes" : "no"}${values.attempt.platform === "web" ? " (does not apply on the web)" : ""}. Time allowed: the app waits ${diagDuration(values.attempt.appWaitMs)} for the permission check and the reading together; the call itself is given no limit.`,
  "debug.diag.ended": (values: { attempt: DeviceAttempt }) =>
    diagEnded(values.attempt),
  "debug.diag.stoppedWaiting": (values: { attempt: DeviceAttempt }) =>
    values.attempt.appStoppedWaitingAfterMs === null
      ? ""
      : `The app's own time ran out: it stopped waiting ${diagDuration(values.attempt.appStoppedWaitingAfterMs)} after the call began, and said the device could not find its position.`,
  "debug.diag.permission": (values: { attempt: DeviceAttempt }) =>
    `Permission: ${diagProbe(values.attempt.permission, (permission) => `${permission.status}, granted: ${permission.isGranted ? "yes" : "no"}, can ask again: ${permission.canAskAgain ? "yes" : "no"}; Android precise or approximate: ${permission.android ?? (values.attempt.platform === "web" ? "does not apply on the web" : "not given")}${permission.ios === null ? "" : `; iOS: ${permission.ios}`}`)}`,
  "debug.diag.providers": (values: { attempt: DeviceAttempt }) =>
    `Providers: ${diagProbe(values.attempt.providers, (providers) => `location services on: ${diagYesNo(providers.isLocationServicesEnabled, values.attempt.platform)}; gps: ${diagYesNo(providers.isGpsAvailable, values.attempt.platform)}; network: ${diagYesNo(providers.isNetworkAvailable, values.attempt.platform)}; passive: ${diagYesNo(providers.isPassiveAvailable, values.attempt.platform)}; background mode: ${diagYesNo(providers.isBackgroundModeEnabled, values.attempt.platform)}`)}`,
  "debug.diag.services": (values: { attempt: DeviceAttempt }) =>
    `Location services enabled: ${diagProbe(values.attempt.servicesEnabled, (isEnabled) => (isEnabled ? "yes" : "no"))}`,
  "debug.diag.lastKnown": (values: { attempt: DeviceAttempt }) =>
    `Last known position: ${diagProbe(values.attempt.lastKnown, (fix) => (fix === null ? "none" : diagFix(fix, values.attempt.platform)))}`,
  // DIAG(android-position) ends.

  "source.address": () => "the page address",
  "source.stored": () => "stored on this device",
  "source.new": () => "made on this launch",
  "source.EXPO_PUBLIC_SERVER_URL": () => "EXPO_PUBLIC_SERVER_URL",
  "source.bundleHost": () => "the machine the app was loaded from",
} satisfies Record<string, (values: never) => string>;

/** The code of a sentence. */
export type WordingCode = keyof typeof SENTENCES;

type ValuesOf<C extends WordingCode> = Parameters<(typeof SENTENCES)[C]>;

/** The sentence for `code`, with its values filled in. */
export function say<C extends WordingCode>(
  code: C,
  ...values: ValuesOf<C>
): string {
  const sentence = SENTENCES[code] as (...args: ValuesOf<C>) => string;
  return sentence(...values);
}
