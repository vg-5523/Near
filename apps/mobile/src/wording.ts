/**
 * Every sentence a person reads in the app, each under a typed code.
 *
 * The server never sends a sentence: it sends codes, and this module turns them
 * into words. A screen writes `say("connection.offline")`, never a sentence of
 * its own, so all wording can be read and changed here.
 *
 * Times, ages, positions and distances are written here too, by `format.ts`, since
 * how a number reads is wording.
 *
 * Owns: the app's wording.
 *
 * Extend: add a code and its sentence to `SENTENCES`. A sentence that takes
 * values is a function of them.
 */

import type { Position } from "@proximity/shared";
import {
  MIN_POLL_ANSWERS,
  REACH_CAP_M,
  // DIAG(android-position)
  REPORT_INTERVAL_MS,
  type Whoami,
  MAX_PULSE_MESSAGES,
} from "@proximity/shared/protocol";
import type { AddressParams } from "./lib/addressParams";
import {
  formatAge,
  formatDistance,
  formatLength,
  formatPosition,
  formatShortTime,
  formatTime,
  formatWait,
} from "./lib/format";
import type { LightStage } from "./lib/light";
import type { PollOutcome } from "./lib/pollBook";
import type { PollNotice } from "./lib/polls";
import type { MadeUpPosition, SavedPosition } from "./lib/positionSource";
// DIAG(android-position)
import type {
  BrowserCheck,
  BrowserCheckAnswer,
  PermissionsApiAnswer,
} from "./lib/browserLocation";
// DIAG(android-position)
import type { DeviceAccuracy, ProviderReport } from "./lib/deviceReading";
// DIAG(android-position)
import type {
  AccuracyChosenBy,
  DeviceAttempt,
  Probe,
  RecordedFix,
} from "./lib/positionDiagnostics";
// DIAG(web-keyboard)
import {
  KEYBOARD_SAMPLE_LIMIT,
  type KeyboardSample,
} from "./lib/keyboardTrace";
// DIAG(web-session)
import {
  CONVERSATION_PAGES,
  EVENT_LIMIT,
  LOAD_LIMIT,
  type ConversationEvent,
  type ConversationPage,
  type KeptFate,
  type SessionSnapshot,
} from "./lib/sessionTrace";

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

/** How far the room reaches, as a sentence of its own. */
function reachesFromYou(reachM: number): string {
  return reachM >= REACH_CAP_M
    ? `It reaches ${formatDistance(REACH_CAP_M)} or more from you.`
    : `It reaches about ${formatDistance(reachM)} from you.`;
}

/**
 * Who came or went, as a quiet row says it: one name, two names joined by
 * "and", or with no names their count.
 */
function whoChanged(names: readonly string[] | null, count: number): string {
  const [first, second] = names ?? [];
  if (first !== undefined && second !== undefined) {
    return `${first} and ${second}`;
  }
  if (first !== undefined) {
    return first;
  }
  return count === 1 ? "1 person" : `${String(count)} people`;
}

/** A made-up position's made-up figure, after its coordinates; nothing when it has none. */
function madeUpFigure(accuracyM: number | null): string {
  return accuracyM === null
    ? ""
    : `, made-up accuracy ${formatDistance(accuracyM)}`;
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

function diagSetAside(attempt: DeviceAttempt): string {
  const { setAside, outcome } = attempt;
  if (setAside === null) {
    return "";
  }
  const figure =
    outcome.kind === "reading" && outcome.fix.accuracyM !== null
      ? `its accuracy, ${outcome.fix.accuracyM.toFixed(1)} m, is over`
      : "its accuracy is over";
  const precision =
    setAside.verdict === "needsPrecise"
      ? ", and the phone allows only an approximate position"
      : "";
  return `Set aside as too rough: ${figure} the app's limit of ${formatDistance(setAside.maxErrorM)}${precision}, so it was not reported.`;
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
    case "notCalled":
      return `Ended${after} with no call to the browser`;
  }
}

function diagPermissionsApi(answer: PermissionsApiAnswer): string {
  switch (answer.kind) {
    case "state":
      return `said "${answer.state}"`;
    case "absent":
      return "absent in this browser";
    case "failed":
      return diagFailed(answer);
  }
}

const BROWSER_ANSWERS: Readonly<Record<BrowserCheckAnswer, string>> = {
  granted: "allowed",
  refused: "refused",
  notRefused:
    "not refused: the call failed another way, so the reading is tried",
};

function diagBrowser(check: BrowserCheck): string {
  const call = check.isBrowserCallMade ? "made" : "not made";
  const error =
    check.error === null
      ? ""
      : `; its error: ${check.error.code === null ? "no code" : `code ${check.error.code}`}, "${check.error.message}"`;
  return `Browser: the Permissions API ${diagPermissionsApi(check.permissionsApi)}; the browser's own call ${call}${error}; this page had a position before: ${check.hadReadOnPage ? "yes" : "no"}. The app's answer: ${BROWSER_ANSWERS[check.answer]}.`;
}

const CHOSEN_BY: Readonly<Record<AccuracyChosenBy, string>> = {
  networkOff: "the app's rule: network location off and gps on",
  usual: "the app's rule: the usual setting",
  noReport: "the app's rule: no provider report, so the usual setting",
  web: "the app's rule: a browser, so High",
  notAndroid: "the app's rule: not Android, so the usual setting",
  control: "the choice on this screen",
};

function diagProviderReport(report: ProviderReport): string {
  switch (report.kind) {
    case "notAsked":
      return "not read (only read on Android)";
    case "timedOut":
      return `no answer within ${diagDuration(report.tookMs)}`;
    case "failed":
      return `${diagFailed(report)}, after ${diagDuration(report.tookMs)}`;
    case "read":
      return `took ${diagDuration(report.tookMs)}; network: ${diagYesNo(report.value.isNetworkAvailable, "android")}; gps: ${diagYesNo(report.value.isGpsAvailable, "android")}`;
  }
}

// DIAG(android-position) ends.

// DIAG(web-keyboard), DIAG(web-session) begin: the time of a diagnostic entry.

function twoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

/** The local time of `atMs` to the millisecond, as 14:03:07.042. */
export function diagClock(atMs: number): string {
  const at = new Date(atMs);
  return `${twoDigits(at.getHours())}:${twoDigits(at.getMinutes())}:${twoDigits(at.getSeconds())}.${String(at.getMilliseconds()).padStart(3, "0")}`;
}

// DIAG(web-keyboard), DIAG(web-session) end.

// DIAG(web-keyboard) begins: how the record of keyboard measures reads.

/** A measure with at most one decimal. */
function diagPx(value: number): string {
  return String(Math.round(value * 10) / 10);
}

function diagFocused(sample: KeyboardSample): string {
  return sample.focused === null
    ? "nothing focused but the page"
    : `focused element top ${diagPx(sample.focused.top)}, bottom ${diagPx(sample.focused.bottom)}`;
}

// DIAG(web-keyboard) ends.

// DIAG(web-session) begins: how the session record reads.

/** How many characters of a room id are shown. */
const ROOM_ID_SHOWN = 6;

function diagRoom(roomId: string): string {
  return `…${roomId.slice(-ROOM_ID_SHOWN)}`;
}

function diagLines(lines: number): string {
  return lines === 1 ? "1 line" : `${String(lines)} lines`;
}

const PAGE_NAMES: Record<ConversationPage, string> = {
  room: "room page (/)",
  plain: "plain page (/plain)",
};

function diagEvent(event: ConversationEvent): string {
  const at = `${diagClock(event.atMs)}, ${PAGE_NAMES[event.page]}`;
  switch (event.kind) {
    case "pageLoaded":
      return `${at}: opened for the first time since the page loaded, its conversation empty${diagKept(event.kept)}`;
    case "reopened":
      return `${at}: opened again in this load, its conversation started empty${diagKept(event.kept)}`;
    case "changed":
      return `${at}: the room changed from ${diagRoom(event.fromRoomId)} to ${diagRoom(event.toRoomId)}; it held ${diagLines(event.linesBefore)}`;
    case "none":
      return `${at}: the room became none, from ${diagRoom(event.fromRoomId)}; it held ${diagLines(event.linesBefore)}`;
    case "fell":
      return `${at}: lines fell from ${String(event.from)} to ${String(event.to)} with no change of room seen`;
    case "restored":
      return `${at}: the conversation was restored, ${diagLines(event.lines)}`;
  }
}

function diagKept(kept: KeptFate): string {
  switch (kept) {
    case "none":
      return "";
    case "discarded":
      return "; the tab's kept conversation was not for this room and reader, and was discarded";
    case "blocked":
      return "; the tab's storage could not be read, so no kept conversation could be restored";
    case "unparsed":
      return "; the tab held a kept conversation that could not be read, and it was discarded";
  }
}

function diagPageLines(session: SessionSnapshot): string {
  return CONVERSATION_PAGES.map((page) => {
    const lines = session.lines[page];
    return `${PAGE_NAMES[page]} ${lines === null ? "not open" : `holds ${diagLines(lines)}`}`;
  }).join("; ");
}

// DIAG(web-session) ends.

/** " <clause>" when a value is known, nothing when it is not. */
function whenKnown<T>(value: T | null, clause: (known: T) => string): string {
  return value === null ? "" : ` ${clause(value)}`;
}

/**
 * What a member is told when a poll could not be asked, a vote not counted,
 * or a poll not closed (spec 005, rule 11). A wait is worded from `nowMs`, by
 * the server's clock; a limit or a wait that is not known is left out.
 */
function pollNotice(notice: PollNotice, nowMs: number): string {
  const shared = {
    notDelivered:
      "The server did not answer in time. It may or may not have been done.",
    INVALID_PAYLOAD: "Not done: the server refused the request as malformed.",
    INTERNAL: "Not done: the server failed while handling it.",
    UNKNOWN_REQUEST: "Not done: the app and the server are different versions.",
    WRONG_ROOM: "Not done: your room changed before the request arrived.",
  };
  if (notice.kind === "vote") {
    switch (notice.code) {
      case "CLOSED":
        return "Not counted: the poll has closed.";
      case "NO_SUCH_ANSWER":
        return "Not counted: that answer is not in the poll.";
      default:
        return shared[notice.code];
    }
  }
  if (notice.kind === "close") {
    switch (notice.code) {
      case "CLOSED":
        return "The poll had already closed.";
      case "NOT_YOURS":
        return "Not closed: only the member who asked can close a poll.";
      default:
        return shared[notice.code];
    }
  }
  const { limit, liftsAtMs } = notice;
  const wait = liftsAtMs === null ? null : formatWait(liftsAtMs - nowMs);
  const characters = whenKnown(
    limit,
    (known) => `The limit is ${String(known)} characters.`,
  );
  switch (notice.code) {
    case "notDelivered":
    case "INVALID_PAYLOAD":
    case "INTERNAL":
    case "UNKNOWN_REQUEST":
    case "WRONG_ROOM":
      return shared[notice.code];
    case "ALREADY_OPEN":
      return `Not asked: you already have a poll open in this room.${whenKnown(wait, (known) => `It closes in ${known}.`)}`;
    case "ROOM_FULL":
      return `Not asked: this room is full of polls.${whenKnown(limit, (known) => `${String(known)} open is the most.`)}${whenKnown(wait, (known) => `A place is free in ${known}.`)}`;
    case "QUESTION_EMPTY":
      return "Not asked: the question is blank.";
    case "QUESTION_TOO_LONG":
      return `Not asked: the question is too long.${characters}`;
    case "QUESTION_UNSHOWN_CHARACTER":
      return "Not asked: the question has a line break, a tab or a hidden control character.";
    case "TOO_FEW_ANSWERS":
      return `Not asked: a poll needs at least ${String(limit ?? MIN_POLL_ANSWERS)} answers.`;
    case "TOO_MANY_ANSWERS":
      return `Not asked: the poll has too many answers.${whenKnown(limit, (known) => `The most is ${String(known)}.`)}`;
    case "ANSWER_EMPTY":
      return "Not asked: an answer is blank.";
    case "ANSWER_TOO_LONG":
      return `Not asked: an answer is too long.${characters}`;
    case "ANSWER_UNSHOWN_CHARACTER":
      return "Not asked: an answer has a line break, a tab or a hidden control character.";
    case "ANSWERS_REPEATED":
      return "Not asked: two answers are the same.";
  }
}

/** How many votes, in words. */
function votesCast(count: number): string {
  return count === 1 ? "1 vote" : `${String(count)} votes`;
}

/** How a closed poll came out, of `votes` in all. */
function pollOutcome(outcome: PollOutcome, votes: number): string {
  switch (outcome.kind) {
    case "won":
      return `${outcome.text} won, ${String(outcome.count)} of ${String(votes)}.`;
    case "tie":
      return "It's a tie.";
    case "none":
      return "Nobody voted.";
  }
}

/** What follows the reader's own name, on their messages and in the member list. */
const READER_MARK = " (you)";

/** Who waved, by name while there are few. */
function whoWaved({
  count,
  first,
  second,
  isReaderIn,
}: {
  count: number;
  first: string | null;
  second: string | null;
  isReaderIn: boolean;
}): string {
  const others = isReaderIn ? count - 1 : count;
  if (isReaderIn) {
    return others === 0
      ? "You waved."
      : others === 1
        ? `You and ${first ?? "someone"} waved.`
        : `You and ${String(others)} others waved.`;
  }
  return others === 1
    ? `${first ?? "Someone"} waved.`
    : others === 2
      ? `${first ?? "Someone"} and ${second ?? "someone"} waved.`
      : `${String(others)} people waved.`;
}

/** How a light ended. */
function lightOver(most: number): string {
  return most === 0
    ? "Nobody else said yes, so nobody lit up."
    : `${String(most)} people lit up.`;
}

const SENTENCES = {
  "app.loading": () => "Starting…",
  "app.crashed": () => "Something in the app failed. The details are below.",
  "app.retry": () => "Try again",

  "intro.headline": () => "Blip puts you in a chat with the people around you.",
  "intro.uses": () => "It uses your location to find who is near.",
  "intro.sees": () =>
    "People in your room see a made-up name for you and roughly how big the room is.",
  "intro.promise": () => "Nobody is shown where you are.",
  "intro.continue": () => "Continue",
  "intro.next": () => "Next, your phone asks for your location.",

  "connection.connected": () => "Connected to the server.",
  "connection.reconnecting": () => "Connecting to the server…",
  "connection.offline": () =>
    "No connection to the server. The app keeps trying.",
  "connection.busy": () => "Blip is busy right now. It will keep trying.",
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

  "override.on": (values: MadeUpPosition) =>
    `Made-up position in use (${values.source === "address" ? "from the page address" : "saved on this device"}): ${formatPosition(values.position)}${madeUpFigure(values.accuracyM)}`,

  "chat.title": () => "Blip",
  "chat.debug": () => "Debug",
  "chat.waiting": () => "Finding out which room you are in…",
  "chat.unknownRoom": () =>
    "Which room you are in is not known: the app has not been able to report your position.",
  "chat.noRoom": () =>
    "You are not in a room. A room forms when someone else with the app is near you.",
  "chat.noRoom.head": () => "You are not in a room.",
  "chat.forming.head": () => "Someone is near.",
  "chat.forming.why": () => "Your room is forming.",
  "chat.noRoom.why": () =>
    "A room forms when someone else with the app is near you.",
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
    isSilenced?: boolean;
  }) =>
    `${values.nickname}${values.isReader ? READER_MARK : ""}${values.isAway ? " (away)" : ""}${values.isSilenced === true ? " (silenced)" : ""}`,
  "chat.noMessages": () =>
    "No messages yet. Only messages sent while you are in this room appear here.",
  "chat.from": (values: {
    nickname: string;
    sentAtMs: number;
    isOwn: boolean;
  }) =>
    `${values.nickname}${values.isOwn ? READER_MARK : ""} · ${formatTime(values.sentAtMs)}`,
  "chat.merge.joinedOlder": () => "Your room joined an older room.",
  "chat.merge.joinedOlderRenamed": () =>
    "Your room joined an older room. Someone there already had your name, so you have a new one.",
  "chat.merge.roomJoined": (values: { count: number }) =>
    `A room of ${String(values.count)} joined yours.`,
  "change.joined": (values: { others: number }) =>
    values.others === 1
      ? "You're in a room with one other person."
      : `You're in a room with ${String(values.others)} other people.`,
  "change.moved": () =>
    "You're in a different room now. Messages from the room before aren't shown here.",
  "change.newName": (values: { nickname: string }) =>
    `Your name here is ${values.nickname}.`,
  "change.renamed": (values: { nickname: string }) =>
    `You are now ${values.nickname}.`,
  "change.alone": () =>
    "Nobody else is in this room right now. A message would reach nobody.",
  "change.arrived": (values: {
    names: readonly string[] | null;
    count: number;
  }) => `${whoChanged(values.names, values.count)} arrived.`,
  "change.left": (values: { names: readonly string[] | null; count: number }) =>
    `${whoChanged(values.names, values.count)} left.`,
  "change.roomEnded": () => "You're no longer in a room.",
  "chat.pollOpened": (values: { nickname: string | null; question: string }) =>
    `${values.nickname ?? "Someone no longer in the room"} asked the room: “${values.question}” Tap to vote.`,
  "chat.shout": (values: { nickname: string | null; text: string }) =>
    `${values.nickname ?? "Someone in another room"} shouted: “${values.text}”`,
  "chat.waves": (values: {
    count: number;
    first: string | null;
    second: string | null;
    isReaderIn: boolean;
  }) => whoWaved(values),
  "chat.light": (values: {
    nickname: string;
    isOwn: boolean;
    stage: LightStage;
    most: number;
  }) =>
    values.stage === "over"
      ? lightOver(values.most)
      : `${values.isOwn ? "You" : values.nickname} asked the room to light up together.`,
  "chat.pending": () => "Sending…",
  "chat.sent": () => "Sent.",
  "chat.notDelivered": () =>
    "The server did not answer in time. The message may or may not have been delivered.",
  "chat.refused.NO_ROOM": () => "Not sent: you are not in a room.",
  "chat.refused.WRONG_ROOM": () =>
    "Not sent: your room changed before the message arrived.",
  "chat.refused.EMPTY": () => "Not sent: the message is empty.",
  "chat.refused.TOO_LONG": () => "Not sent: the message is too long.",
  "chat.refused.TOO_FAST": () =>
    "Not sent: you are sending too fast. Wait a little and send it again.",
  "chat.refused.INVALID_PAYLOAD": () =>
    "Not sent: the server refused the message as malformed.",
  "chat.refused.INTERNAL": () =>
    "Not sent: the server failed while handling the message.",
  "chat.refused.UNKNOWN_REQUEST": () =>
    "Not sent: the app and the server are different versions.",
  "chat.you": (values: { nickname: string }) =>
    `Your name in this room: ${values.nickname}`,
  "chat.another": () => "Another name",
  "chat.another.NO_ROOM": () => "No new name: you are not in a room.",
  "chat.another.WRONG_ROOM": () =>
    "No new name: your room changed before the request arrived.",
  "chat.another.NO_MORE": () =>
    "No new name: you have changed it as many times as one room allows.",
  "chat.another.INVALID_PAYLOAD": () =>
    "No new name: the server refused the request as malformed.",
  "chat.another.INTERNAL": () =>
    "No new name: the server failed while handling the request.",
  "chat.another.UNKNOWN_REQUEST": () =>
    "No new name: the app and the server are different versions.",
  "chat.another.notDelivered": () =>
    "The server did not answer in time. Your name may or may not have changed.",
  "chat.composer": () => "Message",
  "chat.send": () => "Send",

  "voice.record": () => "Record a voice note",
  "voice.discard": () => "Discard",
  "voice.delete": () => "Delete",
  "voice.recordingOf": (values: { maxMs: number }) =>
    `of ${formatLength(values.maxMs)}, recording`,
  "voice.recorded": () => "recorded",
  "voice.starting": () => "Starting…",
  "voice.recording": (values: { elapsedMs: number; maxMs: number }) =>
    `Recording ${formatLength(values.elapsedMs)} of ${formatLength(values.maxMs)}`,
  "voice.waiting": (values: { durationMs: number }) =>
    `Recorded ${formatLength(values.durationMs)}. Send it or discard it.`,
  "voice.stoppedAtMax": (values: { durationMs: number }) =>
    `Stopped at ${formatLength(values.durationMs)}, the longest a voice note can be. Send it or discard it.`,
  "voice.sending": () => "Sending the voice note…",
  "voice.play": (values: { durationMs: number }) =>
    `Play voice note, ${formatLength(Math.max(1_000, values.durationMs))}`,
  "voice.loading": () => "Getting the voice note…",
  "voice.pause": (values: { durationMs: number }) =>
    `Pause voice note, ${formatLength(Math.max(1_000, values.durationMs))}`,
  "voice.length": (values: { ms: number }) => formatLength(values.ms),
  "voice.gone": () => "This voice note is gone.",
  "voice.onRoomPage": () => "Voice note. Open the room page to play it.",
  "voice.notice.limit": (values: {
    sendLimit: number;
    nextAtMs: number | null;
  }) =>
    `You've sent ${String(values.sendLimit)} voice notes in a short time. You can send another ${values.nextAtMs === null ? "in a few minutes" : `at ${formatShortTime(values.nextAtMs)}`}.`,
  "voice.notice.roomChanged": () =>
    "Your recording was discarded, because your room changed.",
  "voice.notice.noMicrophone": () =>
    "Blip can't use the microphone. Allow it in your phone's settings to record. You can still play voice notes.",
  "voice.notice.recordFailed": () => "The recording didn't work. Try again.",
  "voice.notice.notSent": () => "Your voice note wasn't sent. Try again.",
  "voice.notice.maybeSent": () =>
    "The server did not answer in time. Your voice note may or may not have been sent.",
  "voice.notice.serverFull": () =>
    "The server can't take more voice notes right now. Try again in a few minutes.",
  "voice.notice.notTaken": () => "The server didn't take your voice note.",
  "voice.notice.playFailed": () =>
    "The voice note couldn't be played. Tap it to try again.",

  "room.here": (values: { count: number }) => `${String(values.count)} here`,
  "room.away": (values: { count: number }) => `${String(values.count)} away`,
  "room.youAre": (values: { nickname: string }) =>
    `You are ${values.nickname} here.`,
  "room.members": (values: { count: number }) =>
    values.count === 1
      ? "1 person in this room"
      : `${String(values.count)} people in this room`,
  "room.facts": (values: {
    /** `null` when it stands elsewhere. */
    hereCount: number | null;
    /** `null` when there is no space for it. */
    ageMs: number | null;
    awayCount: number | null;
  }) =>
    [
      values.hereCount === null ? null : `${String(values.hereCount)} here`,
      values.ageMs === null ? null : `${formatAge(values.ageMs)} old`,
      values.awayCount === null ? null : `${String(values.awayCount)} away`,
    ]
      .filter((fact) => fact !== null)
      .join(", "),
  "room.callSign": (values: { callSign: string; reachM: number | null }) =>
    `This room is ${values.callSign}, the same for everyone in it.${values.reachM === null ? "" : ` ${reachesFromYou(values.reachM)}`}`,
  "room.who": (values: {
    callSign: string | null;
    hereCount: number;
    awayCount: number | null;
  }) =>
    `${values.callSign === null ? "" : `${values.callSign}. `}Who is in this room: ${String(values.hereCount)} here${values.awayCount === null ? "" : `, ${String(values.awayCount)} away`}`,
  "room.reach": (values: { reachM: number }) => reachesFromYou(values.reachM),
  "name.title": () => "Your name",
  "name.youAre": () => "You are",
  "name.open": (values: { nickname: string }) =>
    `Your name here: ${values.nickname}`,
  "room.age": (values: { ageMs: number }) => `${formatAge(values.ageMs)} old`,
  "silence.about": (values: { nickname: string }) => `About ${values.nickname}`,
  "silence.hint": () => "Press somebody to silence them.",
  "silence.note": () =>
    "Silence them and you stop seeing what they write, say and react with. They aren't told.",
  "silence.isOn": () =>
    "You don't see what they write, say or react with. They aren't told.",
  "silence.failed": () => "That didn't work. Try again.",
  "silence.do": () => "Silence",
  "silence.hear": () => "Hear them again",
  "nearby.few": () => "Fewer than 5",
  "nearby.some": () => "5 to 19",
  "nearby.lots": () => "20 or more",
  "nearby.note": () => "other people with the app in this part of town",
  "pause.title": () => "Take a pause",
  "pause.note": () => "Leave the room without closing the app.",
  "pause.warning": (values: { waitMs: number }) =>
    `This conversation and your name here will be gone. You can go on after ${formatWait(values.waitMs)}.`,
  "pause.key": () => "Pause",
  "pause.now": () => "Pause now",
  "pause.stay": () => "Stay",
  "pause.head": () => "You're paused.",
  "pause.why": () =>
    "You're in no room, and the app tells nobody where you are.",
  "pause.goOn": () => "Go on",
  "pause.goOnIn": (values: { waitMs: number }) =>
    `Go on in ${formatLength(Math.ceil(values.waitMs / 1_000) * 1_000)}`,
  "pulse.lately": (values: { messages: number; windowMs: number }) =>
    `${values.messages >= MAX_PULSE_MESSAGES ? `More than ${String(MAX_PULSE_MESSAGES - 1)} messages` : values.messages === 1 ? "1 message" : `${String(values.messages)} messages`} in the last ${formatWait(values.windowMs)}.`,
  "pulse.quiet": (values: { windowMs: number }) =>
    `Nobody has written in the last ${formatWait(values.windowMs)}.`,
  "pulse.new": () => "Nobody has written yet.",

  "wave.do": () => "Wave",
  "wave.back": () => "Wave back",
  "wave.offline": () => "You're not connected, so nobody saw you wave.",
  "wave.notAnswered": () =>
    "The server didn't answer. Your wave may not have arrived.",
  "wave.tooSoon": () => "You waved a little while ago.",
  "wave.notTaken": () => "Your wave didn't go through.",

  "react.title": () => "React",
  "react.hint": () => "Press and hold to react.",
  "react.open": () => "React to this message",
  "react.search": () => "Find an emoji",
  "react.none": () => "No emoji goes by that.",
  "react.group.faces": () => "Faces",
  "react.group.people": () => "People",
  "react.group.animals": () => "Animals and plants",
  "react.group.food": () => "Food and drink",
  "react.group.places": () => "Places and travel",
  "react.group.activities": () => "Things to do",
  "react.group.objects": () => "Objects",
  "react.group.symbols": () => "Symbols",
  "react.group.flags": () => "Flags",
  "react.takeBack": () => "Take yours back",
  "reactions.title": () => "Who reacted",
  "reactions.key": (values: {
    name: string;
    count: number;
    isYours: boolean;
  }) =>
    `${values.name}, ${String(values.count)}${values.isYours ? ", yours too" : ""}. Press and hold to see who.`,
  "reactions.nobody": () => "Nobody's reaction is left.",
  "reactions.left": () => "Someone who left",
  "reactions.voice": (values: { durationMs: number }) =>
    `Voice note, ${formatLength(values.durationMs)}`,
  "reaction.offline": () =>
    "You're not connected, so your reaction wasn't sent.",
  "reaction.notAnswered": () =>
    "The server didn't answer. Your reaction may not have arrived.",
  "reaction.tooFast": () => "That's a lot of reactions. Wait a moment.",
  "reaction.gone": () => "That message can't be reacted to any more.",
  "reaction.notEmoji": () => "That isn't an emoji the room can show.",
  "reaction.notTaken": () => "Your reaction didn't go through.",

  "light.open": () => "Light up together",
  "light.about": (values: { litMs: number }) =>
    `Everyone here is asked, with your name on it. Whoever says yes gets the same colour on their whole screen for ${formatWait(values.litMs)}, and so do you.`,
  "light.askNow": () => "Ask the room",
  "light.notNow": () => "Not now",
  "light.rest": (values: { waitMs: number }) =>
    `This room was asked not long ago. You can ask in ${formatWait(values.waitMs)}.`,
  "light.standing": () => "Somebody has asked. The question is in the chat.",
  "light.asks": (values: {
    nickname: string;
    isOwn: boolean;
    isPast: boolean;
  }) =>
    `${values.isOwn ? "You" : values.nickname} ${values.isPast ? "asked" : values.isOwn ? "ask" : "asks"}`,
  "light.question": () => "Light up together?",
  "light.why": () =>
    "Your whole screen turns one colour, the same for everyone who says yes, so people here can see who you are.",
  "light.waiting": () =>
    "Nobody is lit yet. Your screen lights up when somebody else says yes.",
  "light.lit": (values: { count: number }) =>
    `${String(values.count)} people are lit up. Say yes and your whole screen turns the same colour, so people here can see who you are.`,
  "light.declined": () => "You're staying dark.",
  "light.passed": () => "That's over.",
  "light.yes": () => "Light up",
  "light.no": () => "Not me",
  "light.takeBack": () => "Take it back",
  "light.count": (values: { count: number }) => `${String(values.count)} lit`,
  "light.left": (values: { leftMs: number }) =>
    `Goes dark in ${formatLength(values.leftMs)}`,
  "light.showName": () => "Show my name",
  "light.hideName": () => "Hide my name",
  "light.dark": () => "Go dark",
  "light.offline": () => "You're not connected, so that wasn't sent.",
  "light.notAnswered": () =>
    "The server didn't answer. That may not have arrived.",
  "light.tooSoon": () => "This room was asked not long ago.",
  "light.alreadyAsked": () => "Somebody has asked already.",
  "light.ended": () => "That's over already.",
  "light.notTaken": () => "That didn't go through.",

  "shout.title": () => "Shout",
  "shout.open": () => "Shout to the rooms near you",
  "shout.field": () => "What do you want to shout?",
  "shout.left": (values: { left: number }) =>
    values.left < 0
      ? `${String(-values.left)} too many`
      : `${String(values.left)} left`,
  "shout.note": (values: { radiusM: number; cooldownMs: number }) =>
    `Your room hears it, and so does every room within about ${formatDistance(values.radiusM)}. Other rooms don't see your name. You can shout once every ${formatWait(values.cooldownMs)}.`,
  "shout.go": () => "Shout",
  "shout.sending": () => "Shouting…",
  "shout.wait": (values: { waitMs: number }) =>
    `You can shout again in ${formatWait(values.waitMs)}.`,
  "shout.offline": () => "You're not connected, so nothing can be shouted.",
  "shout.notAnswered": () =>
    "The server didn't answer in time. Your shout may or may not have gone out.",
  "shout.tooSoon": () => "Not shouted: you shouted a little while ago.",
  "shout.roomChanged": () => "Not shouted: your room has changed.",
  "shout.notTaken": () => "The server didn't take your shout.",
  "shout.from": (values: {
    nickname: string | null;
    isReader: boolean;
    sentAtMs: number;
  }) =>
    `${values.isReader ? "You shouted" : values.nickname === null ? "Shouted from another room" : `${values.nickname} shouted`} at ${formatShortTime(values.sentAtMs)}`,
  "name.asking": () => "Getting another name…",
  "name.changesLeft": ({ left }: { left: number }) =>
    left === 0
      ? "No changes left in this room. You get more in your next one."
      : `${String(left)} ${left === 1 ? "change" : "changes"} left in this room`,
  "name.note": () =>
    "The app gives everyone a name for each room. It changes when your room does.",
  "line.time": (values: { atMs: number }) => formatShortTime(values.atMs),
  "transcript.newBelow": (values: { count: number }) =>
    values.count === 1
      ? "1 new message"
      : `${String(values.count)} new messages`,
  "line.tryAgain": () => "Try again",
  "line.sendToThisRoom": () => "Send to this room",
  "composer.as": (values: { nickname: string }) =>
    `Message as ${values.nickname}`,
  "composer.noRoom": () => "You can write when you're in a room.",
  "composer.stopped": () => "Nothing can be sent from here.",
  "strip.useHere": () => "Use it here",
  "sheet.close": () => "Close",
  "settings.open": () => "Open settings",
  "polls.key": () => "Polls",
  "polls.call": (values: { count: number }) =>
    values.count === 1
      ? "Polls: 1 to vote in"
      : `Polls: ${String(values.count)} to vote in`,
  "polls.results": () => "Results",
  "polls.vote": () => "Vote",
  "polls.seeVotes": () => "See votes",
  "polls.askedBy": (values: { nickname: string | null; isReader: boolean }) =>
    values.isReader
      ? "You asked."
      : `${values.nickname ?? "Someone no longer in the room"} asked.`,
  "polls.standing": (values: { votes: number; closesInMs: number }) =>
    `${votesCast(values.votes)}, ${values.closesInMs > 0 ? `${formatWait(values.closesInMs)} left` : "closing now"}.`,
  "polls.votingClosed": () => "Voting closed.",
  "polls.outcome": (values: { outcome: PollOutcome; votes: number }) =>
    pollOutcome(values.outcome, values.votes),
  "polls.youVoted": () => "You voted",
  "polls.you": () => "you",
  "polls.band": (values: { text: string; count: number; isYours: boolean }) =>
    `${values.text}, ${votesCast(values.count)}${values.isYours ? ", your vote" : ""}`,
  "polls.noneOpen": () => "No poll is open right now.",
  "polls.askSomething": () => "Ask the room something",
  "polls.askTitle": () => "Ask the room",
  "polls.ready": () => "Ready to ask. Press one to fill it in.",
  "polls.ownWords": () => "Or write your own.",
  // The words of each ready-made poll, and its answers, one on each line.
  "polls.ready.loud": () => "Too loud in here?",
  "polls.ready.loud.answers": () => "Yes, too loud\nIt's fine\nLouder, please",
  "polls.ready.hungry": () => "Anyone hungry?",
  "polls.ready.hungry.answers": () => "Starving\nA little\nNo",
  "polls.ready.staying": () => "Staying or going?",
  "polls.ready.staying.answers": () => "Staying\nLeaving soon\nNot sure",
  "polls.ready.firstTime": () => "First time here?",
  "polls.ready.firstTime.answers": () =>
    "First time\nBeen before\nI'm always here",
  "polls.ready.from": () => "Where's everyone from?",
  "polls.ready.from.answers": () => "Nearby\nAnother town\nAnother country",
  "polls.yourQuestion": () => "Your question",
  "polls.askNote": (values: { openForMs: number }) =>
    `It stays open for ${formatWait(values.openForMs)}. The room sees how many voted for each answer, never who.`,
  "polls.removeThis": (values: { number: number }) =>
    `Remove answer ${String(values.number)}`,

  "polls.toggle": (values: { count: number | null; isShown: boolean }) =>
    `${values.isShown ? "Hide" : "Show"} polls${values.count === null ? "" : ` (${String(values.count)} open)`}`,
  "polls.loading": () => "Finding this room's polls…",
  "polls.none": () => "No open polls in this room.",
  "polls.by": (values: { nickname: string | null; closesInMs: number }) =>
    `Asked by ${values.nickname ?? "someone no longer in the room"} · ${values.closesInMs > 0 ? `closes in ${formatWait(values.closesInMs)}` : "closing now"}`,
  "polls.answer": (values: { text: string; count: number; isYours: boolean }) =>
    `${values.text}: ${String(values.count)}${values.isYours ? " (your vote)" : ""}`,
  "polls.close": () => "Close this poll",
  "polls.closed": (values: { question: string }) =>
    `Closed: ${values.question}`,
  "polls.final": (values: { text: string; count: number }) =>
    `${values.text}: ${String(values.count)}`,
  "polls.question": () => "Question",
  "polls.answerField": (values: { number: number }) =>
    `Answer ${String(values.number)}`,
  "polls.addAnswer": () => "Add an answer",
  "polls.removeAnswer": () => "Remove the last answer",
  "polls.ask": () => "Ask the room",
  "polls.notice": (values: { notice: PollNotice; nowMs: number }) =>
    pollNotice(values.notice, values.nowMs),

  "report.starting": () => "Finding your position…",
  "report.refused": () =>
    "The server refused the position report. The app and the server may be different versions.",
  "report.notDelivered": () =>
    "The server did not answer the last position report in time. The app keeps trying.",
  "report.permissionRefused": () =>
    "The app can't put you in a room without your location. You can allow it in your phone's settings.",
  "report.permissionRefusedInBrowser": () =>
    "The app can't put you in a room without your location. Allow location for this site in your browser, then press Try again.",
  "report.needsPreciseInBrowser": () =>
    "The app needs precise location to put you in a room. Allow precise location for this site in your browser, then press Try again.",
  "report.unavailable": () =>
    "Your phone couldn't find where it is. The app keeps trying.",
  "report.tooRough": () =>
    "Your phone's position is too rough to put you in a room. The app keeps trying.",
  "report.needsPrecise": () =>
    "The app needs precise location to put you in a room. Your phone gives it only an approximate position: allow precise location in your phone's settings.",
  "report.notConfigured": () =>
    "There is no server to report to: the app does not know where its server is.",

  "cussFilter.state": (values: { isOn: boolean }) =>
    values.isOn
      ? "Listed swear words are hidden in what you read. Only what you see changes."
      : "Listed swear words are shown in what you read.",
  "cussFilter.toggle": (values: { isOn: boolean }) =>
    values.isOn ? "Show them" : "Hide them",
  "cussFilter.title": () => "Hide listed swear words",
  "cussFilter.note": () => "Only what you see changes.",
  "cussFilter.saveFailed": () =>
    "This choice could not be saved, so it will be forgotten when the app closes.",

  "debug.title": () => "Debug",
  "debug.gallery": () => "Gallery",
  "debug.plainPage": () => "Plain page",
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
  "debug.accuracy": () => "Made-up accuracy in metres (leave empty for none)",
  "debug.accuracyHint": (values: { maxPositionErrorM: number }) =>
    `A made-up accuracy over ${formatDistance(values.maxPositionErrorM)} is treated as no position, as the phone's own rough readings are.`,
  "debug.invalidAccuracy": () =>
    "The made-up accuracy must be a number of metres, 0 or more, or left empty.",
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
      : `made up, ${values.madeUp.source === "address" ? "from the page address" : "saved on this device"}: ${formatPosition(values.madeUp.position)}${madeUpFigure(values.madeUp.accuracyM)}`,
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
  "debug.savedValue": (saved: SavedPosition) =>
    `${formatPosition(saved.position)}${madeUpFigure(saved.accuracyM)}`,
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
    accuracy: DeviceAccuracy | null;
    isChosen: boolean;
  }) =>
    `${values.accuracy === null ? "The app's rule (no choice)" : ACCURACY_NAMES[values.accuracy]}${values.isChosen ? ": in use" : ""}`,
  "debug.diag.noAttempt": () => "No attempt yet.",
  "debug.diag.choiceBar": (values: { accuracy: DeviceAccuracy }) =>
    `Diagnostic: the debug screen has the app ask the phone for ${ACCURACY_NAMES[values.accuracy]} accuracy, in place of its own rule.`,
  "debug.diag.heading": (values: { attempt: DeviceAttempt }) =>
    `Attempt ${String(values.attempt.id)}, at ${formatTime(values.attempt.startedAtMs)}, on ${values.attempt.platform}`,
  "debug.diag.asked": (values: { attempt: DeviceAttempt }) =>
    `Asked: ${values.attempt.call}, accuracy ${ACCURACY_NAMES[values.attempt.accuracy]} (the library's value ${values.attempt.accuracyValue}), chosen by ${CHOSEN_BY[values.attempt.chosenBy]}, settings dialog may show: ${values.attempt.mayShowUserSettingsDialog ? "yes" : "no"}${values.attempt.platform === "web" ? " (does not apply on the web)" : ""}. Time allowed: the app waits ${diagDuration(values.attempt.appWaitMs)} for the permission check and the reading together; the call itself is given no limit.`,
  "debug.diag.providerReport": (values: { attempt: DeviceAttempt }) =>
    `Provider report before the reading: ${diagProviderReport(values.attempt.providerReport)}`,
  "debug.diag.ended": (values: { attempt: DeviceAttempt }) =>
    diagEnded(values.attempt),
  "debug.diag.stoppedWaiting": (values: { attempt: DeviceAttempt }) =>
    values.attempt.appStoppedWaitingAfterMs === null
      ? ""
      : values.attempt.appStoppedWaitingAfterMs < 0
        ? `The app's own time ran out before this call began: it had stopped waiting ${diagDuration(-values.attempt.appStoppedWaitingAfterMs)} earlier, and said the device could not find its position.`
        : `The app's own time ran out: it stopped waiting ${diagDuration(values.attempt.appStoppedWaitingAfterMs)} after the call began, and said the device could not find its position.`,
  "debug.diag.permission": (values: { attempt: DeviceAttempt }) =>
    `Permission: ${diagProbe(values.attempt.permission, (permission) => `${permission.status}, granted: ${permission.isGranted ? "yes" : "no"}, can ask again: ${permission.canAskAgain ? "yes" : "no"}; Android precise or approximate: ${permission.android ?? (values.attempt.platform === "web" ? "does not apply on the web" : "not given")}${permission.ios === null ? "" : `; iOS: ${permission.ios}`}`)}`,
  "debug.diag.providers": (values: { attempt: DeviceAttempt }) =>
    `Providers: ${diagProbe(values.attempt.providers, (providers) => `location services on: ${diagYesNo(providers.isLocationServicesEnabled, values.attempt.platform)}; gps: ${diagYesNo(providers.isGpsAvailable, values.attempt.platform)}; network: ${diagYesNo(providers.isNetworkAvailable, values.attempt.platform)}; passive: ${diagYesNo(providers.isPassiveAvailable, values.attempt.platform)}; background mode: ${diagYesNo(providers.isBackgroundModeEnabled, values.attempt.platform)}`)}`,
  "debug.diag.services": (values: { attempt: DeviceAttempt }) =>
    `Location services enabled: ${diagProbe(values.attempt.servicesEnabled, (isEnabled) => (isEnabled ? "yes" : "no"))}`,
  "debug.diag.setAside": (values: { attempt: DeviceAttempt }) =>
    diagSetAside(values.attempt),
  "debug.diag.browser": (values: { check: BrowserCheck }) =>
    diagBrowser(values.check),
  "debug.diag.lastKnown": (values: { attempt: DeviceAttempt }) =>
    `Last known position: ${diagProbe(values.attempt.lastKnown, (fix) => (fix === null ? "none" : diagFix(fix, values.attempt.platform)))}`,
  // DIAG(android-position) ends.

  // DIAG(web-keyboard) begins: the debug screen's record of keyboard measures.
  "debug.section.keyboard": () => "Browser keyboard (diagnostic)",
  "debug.keyboard.intro": () =>
    `What this browser reported for the chat page while the keyboard opened and closed, newest first, the last ${String(KEYBOARD_SAMPLE_LIMIT)} that differ. Nothing is applied to the page. Kept in this page only, until it reloads.`,
  "debug.keyboard.browser": (values: { userAgent: string }) =>
    `Browser: ${values.userAgent}`,
  "debug.keyboard.none": () =>
    "Nothing measured yet. Open the chat page and tap the message field.",
  "debug.keyboard.heading": (values: {
    sample: KeyboardSample;
    previousAtMs: number | null;
  }) =>
    `${diagClock(values.sample.atMs)}${values.previousAtMs === null ? "" : ` (+${String(values.sample.atMs - values.previousAtMs)} ms)`} · text field focused: ${values.sample.hasTextFocus ? "yes" : "no"}`,
  "debug.keyboard.shown": (values: { sample: KeyboardSample }) =>
    `visualViewport: height ${diagPx(values.sample.shownHeight)}, offsetTop ${diagPx(values.sample.shownOffsetTop)}, pageTop ${diagPx(values.sample.shownPageTop)}, scale ${String(values.sample.shownScale)}`,
  "debug.keyboard.window": (values: { sample: KeyboardSample }) =>
    `innerHeight ${diagPx(values.sample.innerHeight)}, clientHeight ${diagPx(values.sample.clientHeight)}, scrollY ${diagPx(values.sample.scrollY)}`,
  "debug.keyboard.frame": (values: { sample: KeyboardSample }) =>
    `frame top ${diagPx(values.sample.frameTop)}, bottom ${diagPx(values.sample.frameBottom)}; would inset top ${String(values.sample.wouldInset.top)}, bottom ${String(values.sample.wouldInset.bottom)}`,
  "debug.keyboard.focused": (values: { sample: KeyboardSample }) =>
    diagFocused(values.sample),
  // DIAG(web-keyboard) ends.

  // DIAG(web-session) begins: the debug screen's record of this page's session.
  "debug.section.session": () => "This page's session (diagnostic)",
  "debug.session.intro": () =>
    `Why a conversation might have gone empty: this page's loads, its connection, and the last ${String(EVENT_LIMIT)} times a page's conversation was emptied, fell or was restored. Kept in this page only.`,
  "debug.session.loaded": (values: { session: SessionSnapshot }) =>
    `This page loaded at ${diagClock(values.session.loadedAtMs)}; the browser's navigation type: ${values.session.navigationType ?? "unknown"}.`,
  "debug.session.loads": (values: { session: SessionSnapshot }) =>
    values.session.loadsSource === "kept"
      ? `Loads in this tab, newest first (last ${String(LOAD_LIMIT)}): ${values.session.loads.map((atMs) => diagClock(atMs)).join(", ")}`
      : "Loads in this tab: this browser's session storage could not be used, so only this load is known.",
  "debug.session.socket": (values: { session: SessionSnapshot }) =>
    `Socket: connected ${values.session.connects === 1 ? "once" : `${String(values.session.connects)} times`} since this load; last connect ${values.session.lastConnectAtMs === null ? "none" : diagClock(values.session.lastConnectAtMs)}; last disconnect ${values.session.lastDisconnect === null ? "none" : `${diagClock(values.session.lastDisconnect.atMs)}, reason "${values.session.lastDisconnect.reason}"`}.`,
  "debug.session.lines": (values: { session: SessionSnapshot }) =>
    `Conversation now: ${diagPageLines(values.session)}.`,
  "debug.session.eventsHeading": () =>
    "The conversations since this load, newest first:",
  "debug.session.keptWaiting": (values: { session: SessionSnapshot }) =>
    `A kept conversation is waiting for the room on the ${values.session.keptWaiting.map((page) => PAGE_NAMES[page]).join(" and the ")}: it comes back if the first room state names the same room and reader.`,
  "debug.session.eventsNone": () =>
    "No conversation emptied, fallen or restored since this load.",
  "debug.session.event": (values: { event: ConversationEvent }) =>
    diagEvent(values.event),
  // DIAG(web-session) ends.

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
