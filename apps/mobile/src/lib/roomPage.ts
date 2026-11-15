/**
 * The room page's contract: one decided value, `RoomPageModel`, that the
 * page's parts draw, the callbacks they call, `RoomPageActions`, and the
 * function that joins the part functions into the model.
 *
 * The page holds no rule. Each part of the model is decided here or in the
 * module it names, from its own inputs, and a part the shell places is handed
 * its part of the model, whole, and the actions; beyond those only the extra
 * its row names (an element, an inset, the draft). A field added here so
 * reaches the part that needs it without a change to the shell. A part whose
 * builder needs a field the contract does not have reports it and edits
 * neither this file nor the shell: the contract changes on its own.
 *
 * What the model holds, and what it never does:
 * - A sentence is a wording code with its values, never text; a time is a
 *   time in the server's epoch milliseconds, never its text, whose words are
 *   the phone's own at draw time.
 * - Text a member wrote is carried as the reader is shown it, through the
 *   one `hide` the screen holds (`transcriptRows.ts`); no part calls `hide`,
 *   and the log and the draft are never touched. The polls panel is not in
 *   the model: the shell takes its body beside the model, as `pollsPanel`,
 *   and places it in a sheet while the polls are open; the model carries only
 *   what the polls key shows.
 * - Nothing a component measures: the name key's form by its width, the
 *   composer's height, the last line in view, the height of the stack over
 *   the conversation's foot. The text scale is the theme's, and the top bar
 *   hands it to `barShedding`.
 * - The present, `nowMs`, is an input in the server's clock. How often it
 *   steps is `clockStepMs`'s rule.
 * - A part that comes later has its place from the start, as a field that is
 *   `null` now, so the page never changes shape. A key with nothing behind it
 *   yet is absent from its part, so nothing pressable is drawn for it.
 *
 * `nextRoomPage` joins the parts and keeps each one that its own inputs did
 * not change, the same object: the rows change only with the log's lines,
 * the names seen, the room and the reader, `hide`, the room's size class or
 * the not-heard record, never with the draft, the clock or the scroll.
 *
 * Owns: the page's model, which part stands, which page with no room, and
 * when the page's clock steps.
 * Delegates: the rows to `transcriptRows.ts`, the strip to `standing.ts`, the
 * composer to `composerLook.ts`, the room or its absence to `roomSummary` and
 * a report's words to `reportSentence` (`chatSummary.ts`), the gauge to
 * `gaugeOf`, every figure's number to `memberCue`.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { PollsState, Room, RoomState } from "@proximity/shared/protocol";
import { PAGE } from "../theme/tokens";
import { gaugeOf, type Gauge } from "./ageGauge";
import {
  reportSentence,
  roomSummary,
  type ReportSentence,
} from "./chatSummary";
import { composerLook, type ComposerLook } from "./composerLook";
import type { WordHider } from "./cussFilter";
import type { FilterChoice } from "./cussFilterChoice";
import type { Listening } from "./listening";
import { memberCue } from "./memberCue";
import { memberChips, readerNickname, type SeenNicknames } from "./memberList";
import type { LogEntry } from "./messageLog";
import { resultTone, type AnotherResult } from "./nicknameChoice";
import type { ReportStatus } from "./positionKeeper";
import { isConnectionStopped, type ConnectionState } from "./socketClient";
import { standingOf, type Standing } from "./standing";
import {
  isSameFields,
  transcriptRows,
  transcriptTail,
  type StateSquareKind,
  type TranscriptRow,
  type TranscriptTail,
} from "./transcriptRows";

/** A sheet over the page. */
export type OpenSheet = "members" | "name" | "polls";

/** The page's top and bottom insets: the safe area, or the gallery frame's own. */
export interface PageInsets {
  readonly top: number;
  readonly bottom: number;
}

/** The name key: the reader's figure and name, whether another name is on its way, and whether its sheet is open. */
export interface NameKeyPart {
  readonly name: string;
  readonly figure: number;
  readonly isAsking: boolean;
  readonly isOpen: boolean;
}

/** The members key: how many are here and away, the figures of the first others here, and whether its sheet is open. */
export interface MembersKeyPart {
  /** Members not away, the reader among them. */
  readonly hereCount: number;
  readonly awayCount: number;
  /** At most `MEMBERS_KEY_FIGURES` numbers, of others here, in the room's order. */
  readonly figures: readonly number[];
  readonly isOpen: boolean;
}

/** The top bar. */
export interface TopBarPart {
  /** The room's name; `null` until rooms have one. */
  readonly roomName: string | null;
  /** How old the room is, by the server's clock: its words (`room.age`) and its gauge. */
  readonly ageMs: number;
  /** The gauge's pieces; their rectangles are `gaugeRects`'s. */
  readonly gauge: Gauge;
  readonly nameKey: NameKeyPart;
  readonly membersKey: MembersKeyPart;
}

/** The polls key: how many polls are open, `null` before the server has said, and whether the polls are open over the page. */
export interface PollsKeyPart {
  readonly openCount: number | null;
  readonly isOpen: boolean;
}

/** The conversation. */
export interface TranscriptPart {
  /** The rows, the same array while nothing of theirs changes. */
  readonly rows: readonly TranscriptRow[];
  /** The row at the foot, to the present; `null` when there is none. */
  readonly tail: TranscriptTail | null;
  /** The sentence of a conversation with no message yet; `null` once there is one. */
  readonly emptySentence: "chat.noMessages" | null;
  /** Who came and went, in quiet rows at the foot: not told yet, so it has no form. */
  readonly quiet: null;
}

/** The stack over the conversation's foot: its places, each `null` while empty. */
export interface OverlayPart {
  /** The count of messages below the view, to go to the newest: the list always follows the newest, so it has no form yet. */
  readonly newBelow: null;
  /** The card that tells a change of room: not told yet, so it has no form. */
  readonly card: null;
}

/** Which page with no room stands: each has its own mark on the reader's thread. */
export type BeforeRoomState =
  "looking" | "noPosition" | "refused" | "nobodyNear";

/** The code of a sentence on a page with no room. */
export type BeforeRoomSentence =
  ReportSentence | "chat.waiting" | "chat.unknownRoom" | "chat.noRoom";

/** The code of the connection's line on a page with no room. */
export type ConnectionSentence =
  | "connection.connected"
  | "connection.reconnecting"
  | "connection.offline"
  | "connection.replaced"
  | "connection.stopped"
  | "connection.notConfigured";

/** The connection's line under a page's sentences, with its state square. */
export interface ConnectionLine {
  readonly sentence: ConnectionSentence;
  readonly square: StateSquareKind;
}

/** A key on a page with no room, named as the callback it calls. */
export type BeforeRoomKey = "openSettings";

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

/** One member in the members sheet. */
export interface MemberEntry {
  readonly memberKey: string;
  readonly nickname: string;
  readonly isReader: boolean;
  readonly isAway: boolean;
  readonly figure: number;
}

/** The members sheet: the values of its two header sentences (`room.members`; `chat.room`), and every member in the room's order. */
export interface MembersSheetPart {
  readonly count: number;
  readonly beganAtMs: number;
  /** How far the room reaches from the reader; `null` with no number. */
  readonly reachM: number | null;
  readonly members: readonly MemberEntry[];
}

/** The sentence a request for another name ended with. */
export type AnotherSentence =
  `chat.another.${Exclude<AnotherResult, "changed">}`;

/** The cuss filter's row: on or off, and whether the last change could not be saved. */
export interface FilterRow {
  readonly isOn: boolean;
  readonly isSaveFailed: boolean;
}

/** The name sheet. */
export interface NameSheetPart {
  readonly name: string;
  readonly figure: number;
  readonly canAsk: boolean;
  readonly isAsking: boolean;
  /** The last request's sentence and tone in this stay; `null` when there is nothing to say. */
  readonly result: {
    readonly sentence: AnotherSentence;
    readonly tone: "warning" | "refusal";
  } | null;
  /** The filter's row; `null` until the stored choice has been read, when no row is drawn. */
  readonly filter: FilterRow | null;
}

/** The room page, decided: every part, `null` where it does not stand. */
export interface RoomPageModel {
  /** The top bar; `null` with no room. */
  readonly bar: TopBarPart | null;
  /** The polls key; `null` with no room. */
  readonly pollsKey: PollsKeyPart | null;
  /** The strip over the conversation; `null` with no room, or when all is well. */
  readonly strip: Standing | null;
  /** The conversation; `null` with no room. */
  readonly transcript: TranscriptPart | null;
  /** The stack over the conversation's foot; `null` with no room. */
  readonly overlay: OverlayPart | null;
  /** The two piles beside the line, the head's and the foot's: not drawn yet, so it has no form. */
  readonly piles: null;
  readonly composer: ComposerLook;
  /** The page with no room; `null` in a room. */
  readonly beforeRoom: BeforeRoomPart | null;
  /** The page of a room that ended: not told yet, so it has no form. */
  readonly roomEnded: null;
  /** The first screen, before the location question: not shown yet, so it has no form. */
  readonly intro: null;
  /** The sheet over the page; `null` with none, and always with no room. */
  readonly open: OpenSheet | null;
  /** The members sheet's part, whenever there is a room. */
  readonly members: MembersSheetPart | null;
  /** The name sheet's part, whenever there is a room. */
  readonly name: NameSheetPart | null;
}

/**
 * What the page's parts call. A key with nothing behind it yet is absent
 * from its part of the model, so nothing calls its callback.
 */
export interface RoomPageActions {
  /** Sends the draft. */
  readonly send: () => void;
  readonly changeDraft: (draft: string) => void;
  readonly openSheet: (sheet: OpenSheet) => void;
  readonly closeSheet: () => void;
  readonly askAnotherName: () => void;
  /** Turns the cuss filter the other way. */
  readonly switchFilter: () => void;
  /** Goes to the newest message, from reading older ones. */
  readonly goToNewest: () => void;
  readonly closeCard: () => void;
  /** Sends again the line whose row has this key. */
  readonly tryAgain: (key: string) => void;
  /** Opens the phone's settings for the app. */
  readonly openSettings: () => void;
  /** Takes the connection back to this page, from where it is open. */
  readonly connectHere: () => void;
  /** Goes on from the first screen to the location question. */
  readonly goOn: () => void;
  readonly openDebug: () => void;
}

/** What the model is made from. */
export interface RoomPageInputs {
  /** The connection's state; `null` when the app has no server. */
  readonly connectionState: ConnectionState | null;
  readonly roomState: RoomState | null;
  readonly reportStatus: ReportStatus;
  /** The log's lines. */
  readonly entries: readonly LogEntry[];
  readonly seen: SeenNicknames;
  /** The one rule the screen's cuss filter gives. */
  readonly hide: WordHider;
  readonly listening: Listening;
  readonly another: {
    readonly canAsk: boolean;
    readonly isAsking: boolean;
    readonly result: Exclude<AnotherResult, "changed"> | null;
  };
  readonly filter: FilterChoice;
  /** The room's polls; `null` before the server has told them. */
  readonly polls: PollsState | null;
  readonly draft: string;
  /** The present, by the server's clock. */
  readonly nowMs: number;
  /** The sheet the reader opened; `null` with none. */
  readonly open: OpenSheet | null;
  /** The key of the last row in view; `null` at the newest. Read by the stack over the foot and the piles, never by the rows. */
  readonly lastKeyInView: string | null;
  /** Whether this platform can open the phone's settings for the app. */
  readonly canOpenSettings: boolean;
}

/** How many figures the members key draws, at most. */
export const MEMBERS_KEY_FIGURES = 2;

/** The age under which a room's age reads in seconds. */
const AGE_IN_SECONDS_UNDER_MS = 60_000;

/** The clock's step while the room's age reads in seconds. */
const CLOCK_STEP_IN_SECONDS_MS = 1_000;

/** The clock's step once the room's age reads in minutes or more. */
const CLOCK_STEP_MS = 15_000;

/** The stack over the foot while all its places are empty. */
const EMPTY_OVERLAY: OverlayPart = { newBelow: null, card: null };

/**
 * How long the page's clock waits before its next step, for a room
 * `roomAgeMs` old: a second while its age reads in seconds, fifteen after.
 * Returns `null` with no room, when nothing on the page follows the clock.
 */
export function clockStepMs(roomAgeMs: number | null): number | null {
  if (roomAgeMs === null) {
    return null;
  }
  return roomAgeMs < AGE_IN_SECONDS_UNDER_MS
    ? CLOCK_STEP_IN_SECONDS_MS
    : CLOCK_STEP_MS;
}

/** Whether a room of `memberCount` members is dense: its rows in their dense form. */
export function isDenseRoom(memberCount: number): boolean {
  return memberCount > PAGE.denseOver;
}

/** The connection's line on a page with no room: what is wrong with it, or "connected" while the first report is on its way. */
function connectionLine(
  connectionState: ConnectionState | null,
  isFirstReport: boolean,
): ConnectionLine | null {
  if (connectionState === null) {
    return { sentence: "connection.notConfigured", square: "notDelivered" };
  }
  switch (connectionState) {
    case "connected":
      return isFirstReport
        ? { sentence: "connection.connected", square: "sent" }
        : null;
    case "reconnecting":
      return { sentence: "connection.reconnecting", square: "pending" };
    case "offline":
      return { sentence: "connection.offline", square: "notDelivered" };
    case "replaced":
      return { sentence: "connection.replaced", square: "notDelivered" };
    case "stopped":
      return { sentence: "connection.stopped", square: "notDelivered" };
  }
}

/** A page with no room whose words are the report's own sentence. */
function reportPage(
  state: "noPosition" | "refused",
  headline: ReportSentence,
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

/**
 * The page when the reader's room is not known, by the last report: refused
 * permission and needs precise location stand with "refused", no position
 * and too rough with "no position", and anything else in looking's frame.
 */
function unknownRoomPage(
  status: ReportStatus,
  settingsKey: BeforeRoomKey | null,
): Omit<BeforeRoomPart, "connection"> {
  switch (status.kind) {
    case "permissionRefused":
      return reportPage("refused", "report.permissionRefused", settingsKey);
    case "needsPrecise":
      return reportPage("refused", "report.needsPrecise", settingsKey);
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

/** The page with no room, for what stands in for the room (`roomSummary`'s sentence) and the last report. */
function beforeRoomOf(input: {
  readonly summary: "chat.waiting" | "chat.unknownRoom" | "chat.noRoom";
  readonly reportStatus: ReportStatus;
  readonly connectionState: ConnectionState | null;
  readonly canOpenSettings: boolean;
}): BeforeRoomPart {
  const { summary, reportStatus } = input;
  const settingsKey = input.canOpenSettings ? "openSettings" : null;
  let page: Omit<BeforeRoomPart, "connection">;
  switch (summary) {
    case "chat.noRoom":
      page = { state: "nobodyNear", headline: summary, sub: null, key: null };
      break;
    case "chat.waiting":
      page = lookingPage(reportSentence(reportStatus), summary);
      break;
    case "chat.unknownRoom":
      page = unknownRoomPage(reportStatus, settingsKey);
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

/** The reader's own name in `room`; empty in a room state that does not list the reader, which the server never sends. */
function readerName(room: Room, you: string): string {
  return readerNickname(room, you) ?? "";
}

function topBarOf(
  room: Room,
  you: string,
  nowMs: number,
  isAsking: boolean,
  open: OpenSheet | null,
): TopBarPart {
  const ageMs = Math.max(0, nowMs - room.beganAtMs);
  const chips = memberChips(room, you);
  const hereCount = chips.filter((chip) => !chip.isAway).length;
  return {
    roomName: null,
    ageMs,
    gauge: gaugeOf(ageMs),
    nameKey: {
      name: readerName(room, you),
      figure: memberCue(room.id, you),
      isAsking,
      isOpen: open === "name",
    },
    membersKey: {
      hereCount,
      awayCount: chips.length - hereCount,
      figures: chips
        .filter((chip) => !chip.isReader && !chip.isAway)
        .slice(0, MEMBERS_KEY_FIGURES)
        .map((chip) => memberCue(room.id, chip.memberKey)),
      isOpen: open === "members",
    },
  };
}

function membersSheetOf(
  room: Room,
  you: string,
  reachM: number | null,
): MembersSheetPart {
  return {
    count: room.members.length,
    beganAtMs: room.beganAtMs,
    reachM,
    members: memberChips(room, you).map((chip) => ({
      ...chip,
      figure: memberCue(room.id, chip.memberKey),
    })),
  };
}

function nameSheetOf(
  room: Room,
  you: string,
  another: RoomPageInputs["another"],
  filter: FilterChoice,
): NameSheetPart {
  const { result } = another;
  return {
    name: readerName(room, you),
    figure: memberCue(room.id, you),
    canAsk: another.canAsk,
    isAsking: another.isAsking,
    result:
      result === null
        ? null
        : { sentence: `chat.another.${result}`, tone: resultTone(result) },
    filter:
      filter.isOn === null
        ? null
        : { isOn: filter.isOn, isSaveFailed: filter.isSaveFailed },
  };
}

/** A part as it was made, and the inputs it was made from. */
interface Kept<T> {
  readonly inputs: readonly unknown[];
  readonly value: T;
}

/** `previous` when it was made from the same `inputs`, each the same value; otherwise the part `make` makes. */
function keep<T>(
  previous: Kept<T> | undefined,
  inputs: readonly unknown[],
  make: () => T,
): Kept<T> {
  if (
    previous !== undefined &&
    previous.inputs.length === inputs.length &&
    previous.inputs.every((input, i) => Object.is(input, inputs[i]))
  ) {
    return previous;
  }
  return { inputs, value: make() };
}

/** Each part of the last model, with the inputs it was made from. */
interface KeptParts {
  readonly bar: Kept<TopBarPart | null>;
  readonly pollsKey: Kept<PollsKeyPart | null>;
  readonly strip: Kept<Standing | null>;
  readonly rows: Kept<readonly TranscriptRow[] | null>;
  readonly tail: Kept<TranscriptTail | null>;
  readonly transcript: Kept<TranscriptPart | null>;
  readonly composer: Kept<ComposerLook>;
  readonly beforeRoom: Kept<BeforeRoomPart | null>;
  readonly members: Kept<MembersSheetPart | null>;
  readonly name: Kept<NameSheetPart | null>;
}

/** The model, and what it was made from, to make the next one from. */
export interface RoomPageResult {
  readonly model: RoomPageModel;
  readonly kept: KeptParts;
}

/** What every part is decided from, once per model. */
interface PageContext {
  readonly inputs: RoomPageInputs;
  /** The reader's room; `null` with none. */
  readonly room: Room | null;
  /** The reader's member key; empty with no room state. */
  readonly you: string;
  /** The reader's own name; empty with no room. */
  readonly name: string;
  readonly open: OpenSheet | null;
}

/** The parts that stand only in a room and are not the conversation, each kept while its own inputs are the same. */
function keepRoomParts(
  was: KeptParts | undefined,
  { inputs, room, you, open }: PageContext,
): Pick<KeptParts, "bar" | "pollsKey" | "strip" | "members" | "name"> {
  const { another, connectionState, reportStatus, nowMs, filter } = inputs;
  const reachM = inputs.roomState?.reachM ?? null;
  const pollsCount = inputs.polls?.polls.length ?? null;
  return {
    bar: keep(was?.bar, [room, you, nowMs, another.isAsking, open], () =>
      room === null ? null : topBarOf(room, you, nowMs, another.isAsking, open),
    ),
    pollsKey: keep(was?.pollsKey, [room === null, pollsCount, open], () =>
      room === null
        ? null
        : { openCount: pollsCount, isOpen: open === "polls" },
    ),
    strip: keep(
      was?.strip,
      [room === null, connectionState, reportStatus],
      () =>
        room === null ? null : standingOf({ connectionState, reportStatus }),
    ),
    members: keep(was?.members, [room, you, reachM], () =>
      room === null ? null : membersSheetOf(room, you, reachM),
    ),
    name: keep(
      was?.name,
      [room, you, another.canAsk, another.isAsking, another.result, filter],
      () => (room === null ? null : nameSheetOf(room, you, another, filter)),
    ),
  };
}

/** The conversation: its rows, kept while the log's lines, the names, the room and its reader, `hide`, the room's size class and the not-heard record are the same; its foot, kept while it reads the same. */
function keepTranscript(
  was: KeptParts | undefined,
  { inputs, room, you, name }: PageContext,
): Pick<KeptParts, "rows" | "tail" | "transcript"> {
  const { entries, seen, hide, listening, nowMs } = inputs;
  const isDense = room !== null && isDenseRoom(room.members.length);
  const rows = keep(
    was?.rows,
    [entries, room?.id, you, name, seen, hide, isDense, listening],
    () =>
      room === null
        ? null
        : transcriptRows(
            {
              entries,
              roomId: room.id,
              you,
              readerName: name,
              seen,
              hide,
              isDense,
              listening,
            },
            was?.rows.value ?? [],
          ),
  );
  const tail = keep(
    was?.tail,
    [room === null, entries, listening, nowMs],
    () =>
      room === null ? null : transcriptTail({ entries, listening, nowMs }),
  );
  const transcript = keep<TranscriptPart | null>(
    was?.transcript,
    [rows.value, tail.value],
    () =>
      rows.value === null
        ? null
        : {
            rows: rows.value,
            tail: tail.value,
            emptySentence: rows.value.some((row) => row.kind === "message")
              ? null
              : "chat.noMessages",
            quiet: null,
          },
  );
  return { rows, tail, transcript };
}

/**
 * The page's model for `inputs`, keeping from `previous` every part whose
 * own inputs are the same values, and `previous`'s model itself when every
 * part is. `previous` is `null` for the first.
 */
export function nextRoomPage(
  previous: RoomPageResult | null,
  inputs: RoomPageInputs,
): RoomPageResult {
  const was = previous?.kept;
  const { roomState, reportStatus, connectionState } = inputs;
  const summary = roomSummary({
    roomState,
    status: reportStatus,
    isStopped: connectionState !== null && isConnectionStopped(connectionState),
  });
  const room = summary.kind === "room" ? summary.room : null;
  const you = roomState?.you ?? "";
  const context: PageContext = {
    inputs,
    room,
    you,
    name: room === null ? "" : readerName(room, you),
    open: room === null ? null : inputs.open,
  };
  const roomParts = keepRoomParts(was, context);
  const conversation = keepTranscript(was, context);
  const composer = keep(
    was?.composer,
    [inputs.draft, room?.id ?? null, connectionState],
    () =>
      composerLook({
        draft: inputs.draft,
        roomId: room?.id ?? null,
        connectionState,
      }),
  );
  const beforeRoom = keep(
    was?.beforeRoom,
    [
      summary.kind === "room" ? null : summary.code,
      reportStatus,
      connectionState,
      inputs.canOpenSettings,
    ],
    () =>
      summary.kind === "room"
        ? null
        : beforeRoomOf({
            summary: summary.code,
            reportStatus,
            connectionState,
            canOpenSettings: inputs.canOpenSettings,
          }),
  );
  const kept: KeptParts = {
    ...roomParts,
    ...conversation,
    composer,
    beforeRoom,
  };
  const model: RoomPageModel = {
    bar: kept.bar.value,
    pollsKey: kept.pollsKey.value,
    strip: kept.strip.value,
    transcript: kept.transcript.value,
    overlay: room === null ? null : EMPTY_OVERLAY,
    piles: null,
    composer: composer.value,
    beforeRoom: beforeRoom.value,
    roomEnded: null,
    intro: null,
    open: context.open,
    members: kept.members.value,
    name: kept.name.value,
  };
  return {
    model:
      previous !== null && isSameFields(model, previous.model)
        ? previous.model
        : model,
    kept,
  };
}

/** The page's model for `inputs`, made whole, as the gallery makes one from a scene. */
export function roomPageModel(inputs: RoomPageInputs): RoomPageModel {
  return nextRoomPage(null, inputs).model;
}
