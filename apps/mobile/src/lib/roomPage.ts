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
 * neither the contract's modules nor the shell: the contract changes on its
 * own.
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
 *   composer's height, the height of the stack over the conversation's foot.
 *   Where the list stands is the list's to tell (`noteView`), and comes back
 *   decided, as `list`, from the page's hold (`listPlace.ts`). The text scale
 *   is the theme's, and the top bar hands it to `barShedding`, with whether
 *   its part has a room name.
 * - The present, `nowMs`, is an input in the server's clock. How often it
 *   steps is `clockStepMs`'s rule.
 * - A part that comes later has its place from the start, as a field that is
 *   `null` now, so the page never changes shape. A key with nothing behind it
 *   yet is absent from its part, so nothing pressable is drawn for it.
 *
 * `nextRoomPage` joins the parts and keeps each one that its own inputs did
 * not change, the same object: the rows change only with the log's lines,
 * the names seen, the room and the reader, `hide`, the room's size class,
 * the not-heard record, the figure numbers or whether a message can go
 * (which a line's Try again key follows), never with the draft, the clock or
 * the scroll.
 *
 * Owns: the page's model, which part stands, and when the page's clock
 * steps.
 * Delegates: the rows to `transcriptRows.ts`, the count below the view to
 * `listPlace.ts`, the strip to `standing.ts`, the
 * composer to `composerLook.ts`, the room or its absence to `roomSummary`
 * (`chatSummary.ts`), the page with no room to `beforeRoomPage.ts`, keeping
 * a part to `keep.ts`, what changed for the reader (the card, the quiet
 * rows, the page of a room that ended) to `roomChange.ts`, the gauge to
 * `gaugeOf`, every figure's number to
 * `memberFigure`: the server's number for the member when the inputs carry
 * one, the stand-in `memberCue` when they do not.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type {
  NearbyBand,
  PollsState,
  Renames,
  Room,
  RoomState,
  ShoutState,
} from "@proximity/shared/protocol";
import { PAGE } from "../theme/tokens";
import { gaugeOf, type Gauge } from "./ageGauge";
import { beforeRoomOf, type BeforeRoomPart } from "./beforeRoomPage";
import { roomSummary } from "./chatSummary";
import { composerLook, type ComposerLook } from "./composerLook";
import type { WordHider } from "./cussFilter";
import type { FilterChoice } from "./cussFilterChoice";
import { AGE_IN_SECONDS_UNDER_MS } from "./format";
import { INTRO_PART, type IntroPart } from "./introPage";
import { isSameFields, keep, type Kept } from "./keep";
import type { Listening } from "./listening";
import {
  newBelowOf,
  type ListHold,
  type ListPull,
  type ListView,
} from "./listPlace";
import { memberChips, readerNickname, type SeenNicknames } from "./memberList";
import type { LogEntry } from "./messageLog";
import { resultTone, type AnotherResult } from "./nicknameChoice";
import type { Piles } from "./pile";
import {
  changeCardOf,
  quietRowsOf,
  roomEndedOf,
  type ChangeCardPart,
  type QuietRow,
  type RoomChange,
  type RoomEndedPart,
} from "./roomChange";
import type { ReportStatus } from "./positionKeeper";
import { canSendOver } from "./sendChoice";
import type { ShoutFault } from "./shouts";
import { isConnectionStopped, type ConnectionState } from "./socketClient";
import { standingOf, type Standing } from "./standing";
import {
  memberFigure,
  transcriptRows,
  transcriptTail,
  type MemberCues,
  type StateSquareKind,
  type TranscriptRow,
  type TranscriptTail,
} from "./transcriptRows";
import type { PlayingMemo } from "./voicePlayer";
import type { RecorderPhase, VoiceNotice } from "./voiceRecorder";

/** A sheet over the page. */
export type OpenSheet =
  "members" | "name" | "polls" | "shout" | "react" | "reactions";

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
  /** Members away; `null` when nobody is, and the key says nothing of it. */
  readonly awayCount: number | null;
  /** At most `MEMBERS_KEY_FIGURES` numbers, of others here, in the room's order. */
  readonly figures: readonly number[];
  readonly isOpen: boolean;
}

/** The top bar. */
export interface TopBarPart {
  /** The room's call sign, such as "Kilo 7"; `null` with none given. */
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
  /** The quiet rows at the foot, under the row to the present, that tell the newest change of who is here (`roomChange.ts`); `null` with none. */
  readonly quiet: readonly QuietRow[] | null;
  /** Where the page has last sent the list (`listPlace.ts`): the list goes there whenever its count grows, and a list drawn afresh starts there. Never the place, which changes as the reader scrolls. */
  readonly pull: ListPull;
}

/** The stack over the conversation's foot: its places, each `null` while empty. */
export interface OverlayPart {
  /** The count of messages below the view, to go to the newest: the list always follows the newest, so it has no form yet. */
  readonly newBelow: number | null;
  /** The card that tells a change of room (`roomChange.ts`); `null` with none. */
  readonly card: ChangeCardPart | null;
}

/** One member in the members sheet. */
export interface MemberEntry {
  readonly memberKey: string;
  readonly nickname: string;
  readonly isReader: boolean;
  readonly isAway: boolean;
  /** Whether the reader has silenced them. */
  readonly isSilenced: boolean;
  readonly figure: number;
}

/** The member the reader picked, to silence them or hear them again. */
export interface PickedMember extends MemberEntry {
  /** Whether the request for it is on its way, or the last one failed; `null` with neither. */
  readonly request: "asking" | "failed" | null;
  /** Whether a request can be made: none is on its way, and the connection stands. */
  readonly canAsk: boolean;
}

/** The members sheet: the values of its two header sentences (`room.members`; `chat.room`), and every member in the room's order. */
export interface MembersSheetPart {
  /** The room's call sign. */
  readonly callSign: string;
  readonly count: number;
  readonly beganAtMs: number;
  /** How far the room reaches from the reader; `null` with no number. */
  readonly reachM: number | null;
  readonly members: readonly MemberEntry[];
  /** The member picked, never the reader; `null` with none. */
  readonly picked: PickedMember | null;
}

/** The sentence a request for another name ended with. */
export type AnotherSentence =
  `chat.another.${Exclude<AnotherResult, "changed">}`;

/** The cuss filter's row: on or off, and whether the last change could not be saved. */
export interface FilterRow {
  readonly isOn: boolean;
  readonly isSaveFailed: boolean;
}

/**
 * Where a request for another name stands, as a state line draws it: on its
 * way, or how the last one in this stay ended, the square of a message's
 * state that says the same, and the sentence beside it.
 */
export interface NameRequest {
  readonly state: StateSquareKind;
  readonly sentence: "name.asking" | AnotherSentence;
}

/** The name sheet. */
export interface NameSheetPart {
  readonly name: string;
  readonly figure: number;
  readonly canAsk: boolean;
  /** The changes the reader has in this room. */
  readonly renames: Renames | null;
  /** Where a request stands; `null` when none is on its way and the last said nothing. */
  readonly request: NameRequest | null;
  /** The filter's row; `null` until the stored choice has been read, when no row is drawn. */
  readonly filter: FilterRow | null;
}

/** Voice memos over the conversation's foot: the recorder bar in the composer's place, and what the member is told. */
export interface VoicePart {
  /** Where a recording stands; `null` with none, when the composer stands. */
  readonly bar: Exclude<RecorderPhase, { phase: "idle" }> | null;
  /** The last thing to be told, with a room or with none; `null` with nothing. */
  readonly notice: VoiceNotice | null;
}

/** What the page holds of voice memos (`useVoice`). */
export interface VoiceInputs {
  /** Whether this platform records, and the server takes memos in this room. */
  readonly canRecord: boolean;
  readonly recording: RecorderPhase;
  readonly notice: VoiceNotice | null;
  /** The memo that plays; `null` when none does. */
  readonly playing: PlayingMemo | null;
}

/** What the page holds of silencing: whom the reader has silenced and picked, and how the last request stands. */
export interface SilenceInputs {
  readonly silenced: ReadonlySet<string>;
  /** The member key picked in the members sheet; `null` with none. */
  readonly picked: string | null;
  readonly silencing: {
    readonly memberKey: string | null;
    readonly isAsking: boolean;
    readonly isFailed: boolean;
  };
}

/** Nobody silenced, picked or asked for. */
export const NO_SILENCE: SilenceInputs = {
  silenced: new Set(),
  picked: null,
  silencing: { memberKey: null, isAsking: false, isFailed: false },
};

/** The page a shout is written on. */
export interface ShoutPart {
  readonly state: ShoutState;
  /** Whether the connection stands, without which nothing goes. */
  readonly canSend: boolean;
}

/** No voice memos: what a page without them is made from. */
export const NO_VOICE: VoiceInputs = {
  canRecord: false,
  recording: { phase: "idle" },
  notice: null,
  playing: null,
};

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
  /** The two piles beside the line, the head's and the foot's; `null` while they are not drawn, which is always yet. */
  readonly piles: Piles | null;
  readonly composer: ComposerLook;
  readonly voice: VoicePart;
  /** The page with no room; `null` in a room. */
  readonly beforeRoom: BeforeRoomPart | null;
  /** How many other people are about, as a band, on the page that says nobody is near or of a room that ended; `null` otherwise. */
  readonly nearby: NearbyBand | null;
  /** The page of a room that ended, in place of the page with no room while it says nobody is near; `null` otherwise. */
  readonly roomEnded: RoomEndedPart | null;
  /** The first screen, over the whole page while the reader is before the location question; `null` after. */
  readonly intro: IntroPart | null;
  /** The sheet over the page; `null` with none, and always with no room. */
  readonly open: OpenSheet | null;
  /** The members sheet's part, whenever there is a room. */
  readonly members: MembersSheetPart | null;
  /** The name sheet's part, whenever there is a room. */
  readonly name: NameSheetPart | null;
  /** The shout page's part; `null` with no room, or where the server takes no shouts, and then no key leads to it. */
  readonly shout: ShoutPart | null;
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
  /** Opens the page to react to a message from, or the one of who reacted to it with `emoji` first. */
  readonly openMessage: (
    sheet: "react" | "reactions",
    messageId: string,
    emoji: string | null,
  ) => void;
  readonly closeSheet: () => void;
  /** Opens the members sheet with the member picked, or picks them there; `null` picks nobody. */
  readonly pickMember: (memberKey: string | null) => void;
  /** Silences the member for the reader, or lets them be heard again. */
  readonly silenceMember: (memberKey: string, isSilenced: boolean) => void;
  /** Shouts the text. Resolves to why it did not go out, `null` when it did. */
  readonly shout: (text: string) => Promise<ShoutFault | null>;
  /** Leaves the room and stops reporting, until the reader goes on. */
  readonly pause: () => void;
  readonly askAnotherName: () => void;
  /** Turns the cuss filter the other way. */
  readonly switchFilter: () => void;
  /** Goes to the newest message, from reading older ones. */
  readonly goToNewest: () => void;
  /** Tells the page where the conversation's list stands, each time that changes. */
  readonly noteView: (view: ListView) => void;
  readonly closeCard: () => void;
  /** Sends again the line whose row has this key. */
  readonly tryAgain: (key: string) => void;
  /** Starts recording a voice memo. */
  readonly recordVoice: () => void;
  /** Sends the recording, stopping it first. */
  readonly sendVoice: () => void;
  readonly discardVoice: () => void;
  readonly closeVoiceNotice: () => void;
  /** Plays the voice memo whose row has this key, pauses it, or plays it on. */
  readonly playVoice: (key: string) => void;
  /** Plays the voice memo whose row has this key on from a place in it, when it plays or is paused. */
  readonly seekVoice: (key: string, positionMs: number) => void;
  /** How far into the voice memo that plays or is paused, read by whatever draws it moving. */
  readonly voicePositionMs: () => number;
  /** The levels of the recording so far, read by whatever draws it growing. */
  readonly voiceLevels: () => readonly number[];
  /** Opens the phone's settings for the app. */
  readonly openSettings: () => void;
  /** Runs one report that may ask for the location permission, from the refused page. */
  readonly askLocationAgain: () => void;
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
  /** Where the conversation's list stands, the last row in view among it. Read by the conversation's part, the stack over the foot and the piles, never by the rows. */
  readonly list: ListHold;
  /** Whether this platform can open the phone's settings for the app. */
  readonly canOpenSettings: boolean;
  /** Whether this platform asks again by a press on the refused page: the web build. */
  readonly canAskLocationAgain: boolean;
  /** Whether a report that press started is on its way. */
  readonly isAskingLocationAgain: boolean;
  /** Each member's figure number as the server gives it, by member key; `null` while it gives none, when every figure is the stand-in `memberCue`. */
  readonly cues: MemberCues | null;
  /** The room's name as the server gives it; `null` while it gives none. */
  readonly roomName: string | null;
  /** Whether the reader is before the location question: it is still ahead, and they have not gone on from the first screen. */
  readonly isBeforeQuestion: boolean;
  /** What the page has noted of the reader's room states, to tell what changed. */
  readonly change: RoomChange;
  readonly voice: VoiceInputs;
  readonly silence: SilenceInputs;
  /** What the reader may do with shouts; `null` when the server takes none or has not said. */
  readonly shouts: ShoutState | null;
}

/** How many figures the members key draws, at most. */
export const MEMBERS_KEY_FIGURES = 2;

/** The clock's step while the room's age reads in seconds. */
const CLOCK_STEP_IN_SECONDS_MS = 1_000;

/** The clock's step once the room's age reads in minutes or more. */
const CLOCK_STEP_MS = 15_000;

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

/** The reader's own name in `room`; empty in a room state that does not list the reader, which the server never sends. */
function readerName(room: Room, you: string): string {
  return readerNickname(room, you) ?? "";
}

function topBarOf(
  room: Room,
  you: string,
  inputs: Pick<RoomPageInputs, "nowMs" | "cues" | "roomName">,
  isAsking: boolean,
  open: OpenSheet | null,
): TopBarPart {
  const { nowMs, cues } = inputs;
  const ageMs = Math.max(0, nowMs - room.beganAtMs);
  const chips = memberChips(room, you);
  const hereCount = chips.filter((chip) => !chip.isAway).length;
  return {
    roomName: inputs.roomName,
    ageMs,
    gauge: gaugeOf(ageMs),
    nameKey: {
      name: readerName(room, you),
      figure: memberFigure(cues, room.id, you),
      isAsking,
      isOpen: open === "name",
    },
    membersKey: {
      hereCount,
      awayCount: chips.length > hereCount ? chips.length - hereCount : null,
      figures: chips
        .filter((chip) => !chip.isReader && !chip.isAway)
        .slice(0, MEMBERS_KEY_FIGURES)
        .map((chip) => memberFigure(cues, room.id, chip.memberKey)),
      isOpen: open === "members",
    },
  };
}

function membersSheetOf(
  room: Room,
  you: string,
  reachM: number | null,
  inputs: Pick<RoomPageInputs, "cues" | "silence" | "connectionState">,
): MembersSheetPart {
  const { cues, silence } = inputs;
  const members = memberChips(room, you).map((chip) => ({
    ...chip,
    isSilenced: silence.silenced.has(chip.memberKey),
    figure: memberFigure(cues, room.id, chip.memberKey),
  }));
  return {
    callSign: room.callSign,
    count: room.members.length,
    beganAtMs: room.beganAtMs,
    reachM,
    members,
    picked: pickedOf(members, inputs),
  };
}

/** The member the reader picked among `members`, and where the request for them stands; `null` with none, for the reader, and for somebody who has left. */
function pickedOf(
  members: readonly MemberEntry[],
  {
    silence: { picked, silencing },
    connectionState,
  }: Pick<RoomPageInputs, "silence" | "connectionState">,
): PickedMember | null {
  const member = members.find(({ memberKey }) => memberKey === picked);
  if (member === undefined || member.isReader) {
    return null;
  }
  const { isAsking, isFailed } = silencing;
  const isForThem = silencing.memberKey === member.memberKey;
  return {
    ...member,
    request: !isForThem
      ? null
      : isAsking
        ? "asking"
        : isFailed
          ? "failed"
          : null,
    canAsk: !isAsking && canSendOver(connectionState),
  };
}

/**
 * Where a request for another name stands: on its way while one is, which
 * hides how the one before it ended; else how the last ended, a warning as a
 * message that may not have arrived, a refusal as a refused one; `null` with
 * nothing to say.
 */
function nameRequestOf(another: RoomPageInputs["another"]): NameRequest | null {
  const { isAsking, result } = another;
  if (isAsking) {
    return { state: "pending", sentence: "name.asking" };
  }
  if (result === null) {
    return null;
  }
  return {
    state: resultTone(result) === "warning" ? "notDelivered" : "refused",
    sentence: `chat.another.${result}`,
  };
}

function nameSheetOf(
  room: Room,
  you: string,
  renames: Renames | null,
  another: RoomPageInputs["another"],
  filter: FilterChoice,
  cues: MemberCues | null,
): NameSheetPart {
  return {
    name: readerName(room, you),
    figure: memberFigure(cues, room.id, you),
    canAsk: another.canAsk && renames?.left !== 0,
    renames,
    request: nameRequestOf(another),
    filter:
      filter.isOn === null
        ? null
        : { isOn: filter.isOn, isSaveFailed: filter.isSaveFailed },
  };
}

/** Each part of the last model, with the inputs it was made from. */
interface KeptParts {
  readonly bar: Kept<TopBarPart | null>;
  readonly pollsKey: Kept<PollsKeyPart | null>;
  readonly strip: Kept<Standing | null>;
  readonly rows: Kept<readonly TranscriptRow[] | null>;
  readonly tail: Kept<TranscriptTail | null>;
  readonly transcript: Kept<TranscriptPart | null>;
  readonly listOverlay: Kept<OverlayPart | null>;
  readonly overlay: Kept<OverlayPart | null>;
  readonly composer: Kept<ComposerLook>;
  readonly voice: Kept<VoicePart>;
  readonly beforeRoom: Kept<BeforeRoomPart | null>;
  readonly quiet: Kept<readonly QuietRow[] | null>;
  readonly roomEnded: Kept<RoomEndedPart | null>;
  readonly members: Kept<MembersSheetPart | null>;
  readonly name: Kept<NameSheetPart | null>;
  readonly shout: Kept<ShoutPart | null>;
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
): Pick<
  KeptParts,
  "bar" | "pollsKey" | "strip" | "members" | "name" | "shout"
> {
  const { another, connectionState, reportStatus, nowMs, filter, cues } =
    inputs;
  const { silence, shouts } = inputs;
  const canSend = canSendOver(connectionState);
  const reachM = inputs.roomState?.reachM ?? null;
  const renames = inputs.roomState?.renames ?? null;
  const pollsCount = inputs.polls?.polls.length ?? null;
  return {
    bar: keep(
      was?.bar,
      [room, you, nowMs, another.isAsking, open, cues, inputs.roomName],
      () =>
        room === null
          ? null
          : topBarOf(room, you, inputs, another.isAsking, open),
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
    members: keep(
      was?.members,
      [
        room,
        you,
        reachM,
        cues,
        silence.silenced,
        silence.picked,
        silence.silencing,
        canSend,
      ],
      () => (room === null ? null : membersSheetOf(room, you, reachM, inputs)),
    ),
    shout: keep(was?.shout, [room === null, shouts, canSend], () =>
      room === null || shouts === null ? null : { state: shouts, canSend },
    ),
    name: keep(
      was?.name,
      [
        room,
        you,
        renames?.left,
        renames?.allowed,
        another.canAsk,
        another.isAsking,
        another.result,
        filter,
        cues,
      ],
      () =>
        room === null
          ? null
          : nameSheetOf(room, you, renames, another, filter, cues),
    ),
  };
}

/** Conversation rows depend on the send state, counts and room features; its foot and list overlay are held separately. */
function keepTranscript(
  was: KeptParts | undefined,
  { inputs, room, you, name }: PageContext,
): Pick<KeptParts, "rows" | "tail" | "quiet" | "transcript" | "listOverlay"> {
  const { entries, seen, hide, listening, nowMs, cues, change } = inputs;
  const isDense = room !== null && isDenseRoom(room.members.length);
  const canSend = canSendOver(inputs.connectionState);
  const rows = keep(
    was?.rows,
    [
      entries,
      room?.id,
      you,
      name,
      seen,
      hide,
      isDense,
      listening,
      cues,
      canSend,
      inputs.voice.playing,
    ],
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
              cues,
              canSend,
              playing: inputs.voice.playing,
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
  const quiet = keep(
    was?.quiet,
    [change, room, you, entries, seen, cues],
    () =>
      room === null
        ? null
        : quietRowsOf({ change, room, you, cues, entries, seen }),
  );
  const transcript = keep<TranscriptPart | null>(
    was?.transcript,
    [rows.value, tail.value, quiet.value, inputs.list.pull],
    () =>
      rows.value === null
        ? null
        : {
            rows: rows.value,
            tail: tail.value,
            emptySentence: rows.value.some((row) => row.kind === "message")
              ? null
              : "chat.noMessages",
            quiet: quiet.value,
            pull: inputs.list.pull,
          },
  );
  const newBelow =
    rows.value === null ? null : newBelowOf(rows.value, inputs.list.place);
  const listOverlay = keep<OverlayPart | null>(
    was?.listOverlay,
    [rows.value === null, newBelow],
    () => (rows.value === null ? null : { newBelow, card: null }),
  );
  return { rows, tail, quiet, transcript, listOverlay };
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
    [inputs.draft, room?.id ?? null, connectionState, inputs.voice.canRecord],
    () =>
      composerLook({
        draft: inputs.draft,
        roomId: room?.id ?? null,
        connectionState,
        canRecord: inputs.voice.canRecord,
      }),
  );
  const { recording, notice } = inputs.voice;
  const voice = keep(was?.voice, [recording, notice], () => ({
    bar: recording.phase === "idle" ? null : recording,
    notice,
  }));
  const beforeRoom = keep(
    was?.beforeRoom,
    [
      summary.kind === "room" ? null : summary.code,
      reportStatus,
      connectionState,
      inputs.canOpenSettings,
      inputs.canAskLocationAgain,
      inputs.isAskingLocationAgain,
    ],
    () =>
      summary.kind === "room"
        ? null
        : beforeRoomOf({
            summary: summary.code,
            reportStatus,
            connectionState,
            canOpenSettings: inputs.canOpenSettings,
            canAskLocationAgain: inputs.canAskLocationAgain,
            isAskingLocationAgain: inputs.isAskingLocationAgain,
          }),
  );
  const { change, cues } = inputs;
  const overlay = keep(
    was?.overlay,
    [change, room, you, cues, conversation.listOverlay.value],
    () =>
      room === null
        ? null
        : {
            newBelow: conversation.listOverlay.value?.newBelow ?? null,
            card: changeCardOf({ change, room, you, cues }),
          },
  );
  const roomEnded = keep(was?.roomEnded, [change, beforeRoom.value], () =>
    beforeRoom.value === null ? null : roomEndedOf(change, beforeRoom.value),
  );
  const kept: KeptParts = {
    ...roomParts,
    ...conversation,
    composer,
    voice,
    beforeRoom,
    overlay,
    roomEnded,
  };
  const model: RoomPageModel = {
    bar: kept.bar.value,
    pollsKey: kept.pollsKey.value,
    strip: kept.strip.value,
    transcript: kept.transcript.value,
    overlay: overlay.value,
    piles: null,
    composer: composer.value,
    voice: voice.value,
    beforeRoom: roomEnded.value === null ? beforeRoom.value : null,
    roomEnded: roomEnded.value,
    nearby:
      roomEnded.value !== null || beforeRoom.value?.state === "nobodyNear"
        ? (roomState?.nearby ?? null)
        : null,
    intro: inputs.isBeforeQuestion ? INTRO_PART : null,
    open: context.open,
    members: kept.members.value,
    name: kept.name.value,
    shout: kept.shout.value,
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
