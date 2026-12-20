/**
 * The conversation's rows on the room page, from the log's lines: which
 * message heads a run, which carries a time, where a silence or a not-heard
 * stretch stands, the marker lines, and the dense form; and the one row at
 * the conversation's foot, the quiet or the stretch not heard since the last
 * line.
 *
 * A message heads a run when it is the first message, when its sender is not
 * the last message's, and after a silence or a not-heard stretch; the
 * reader's own lines, sent or not, are one sender. A message carries a time
 * when it is the first message and after a silence or a not-heard stretch, and
 * only when it has one: the reader's own unsent line has none. In a dense
 * room no row carries a time, as the dense form draws none. A silence
 * stands between two lines with times whose gap draws ticks (`silence.ts`);
 * an unsent line has no time, so no silence is drawn before it and it does
 * not move the time the next silence is measured from. Where the phone was
 * not listening for any of a gap (`listening.ts`), a not-heard stretch stands
 * in place of the silence, however long or short the gap, since something
 * may have been said in it. A marker line is a row of its own, and the
 * message after it heads a run. That a not-heard stretch, like a silence,
 * heads the next message and gives it its time is this model's rule: the
 * stretch claims no length, so the time says when talk is heard again.
 *
 * A line of the reader's own that may be sent again (`mayTryAgain`: not
 * delivered, or refused for a reason a second try could cure) carries its
 * Try again key while a message can go, by Send's own rule (`canSendOver`):
 * none while the connection is offline, replaced or stopped, or with no
 * server, since its press could send nothing then. The key's word says where
 * a press sends it (`tryAgainWordOf`): "Try again" for a line sent to the
 * reader's room now, "Send to this room" for one sent to another room.
 *
 * Each row carries what its component draws and nothing to work out: the
 * text as the reader is shown it, through the one `hide` the screen holds,
 * so no component calls `hide`; the sender's name as it is now; the figure's
 * number, the server's for its sender when it gives one, and otherwise the
 * stand-in from the reader's room now for every line (`memberFigure`); a
 * message's time as a time, never its text, with whether it shows. A row's
 * fields are values that compare equal when nothing of the row changed, and
 * a row equal to one of the previous rows is that same object, so a row
 * component remembered by its row is not drawn again.
 *
 * Owns: the rule from the log's lines to the rows.
 * Extend: a new kind of log line fails to compile in `readLine` until it is
 * given its row.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { WordHider } from "./cussFilter";
import { isSameFields } from "./keep";
import { lineSentAtMs, wasNotHeard, type Listening } from "./listening";
import type { LightStage } from "./light";
import { memberCue } from "./memberCue";
import { senderNickname, type SeenNicknames } from "./memberList";
import {
  mayTryAgain,
  type LogEntry,
  type LogMarker,
  type OwnEntry,
  type SendRefusalCode,
} from "./messageLog";
import { silenceGapMs, silenceTicks } from "./silence";
import type { PlayingMemo } from "./voicePlayer";
import { SILENCE } from "../theme/tokens";

/** The kind of state square: on its way, sent, may not have arrived, refused. */
export type StateSquareKind = "pending" | "sent" | "notDelivered" | "refused";

/** The word of the key that sends one of the reader's own failed lines again: for a line of the room now, and for one carried from another room. */
export type TryAgainWord = "line.tryAgain" | "line.sendToThisRoom";

/** The sentence under one of the reader's own lines that has not been delivered. */
export type LineStateSentence =
  | "chat.pending"
  | "chat.sent"
  | "chat.notDelivered"
  | `chat.refused.${SendRefusalCode}`;

/** What a voice memo's row can do: play; stop its fetching; pause; play on; or nothing for good. */
export type VoicePhase = "ready" | PlayingMemo["phase"] | "gone";

/** A message, delivered or the reader's own on its way, or a voice memo. */
export interface MessageRow {
  readonly kind: "message";
  /** The message's id, or the token of the reader's own line not yet delivered. */
  readonly key: string;
  /** What the list knows the row by: its key, or on the reader's own line its token, which it keeps as it is delivered, so that the row that was drawn stays. */
  readonly listKey: string;
  /** The sender's member key: the reader's own for the reader's lines. */
  readonly sender: string;
  readonly isOwn: boolean;
  /** Whether it heads a run: its sender's name and figure, and the space above. */
  readonly isHead: boolean;
  /** Whether the room is dense: the name inline and the figure on every row. */
  readonly isDense: boolean;
  /** The sender's name as it is now; the reader's own name on the reader's lines. */
  readonly name: string;
  /** The number the sender's figure is drawn from. */
  readonly figure: number;
  /** When it was sent, in the server's epoch milliseconds; `null` for the reader's own line not yet delivered. */
  readonly sentAtMs: number | null;
  /** Whether its time shows. */
  readonly isTimeShown: boolean;
  /** The text as the reader is shown it; empty for a voice memo. */
  readonly text: string;
  /** How long the voice memo is; `null` for a text. */
  readonly voiceMs: number | null;
  /** The voice memo's waveform; `null` for a text. */
  readonly voiceBars: readonly number[] | null;
  /** What the voice memo's row can do; `null` for a text. */
  readonly voicePhase: VoicePhase | null;
  /** The state square of the reader's own line not yet delivered; `null` for a delivered message. */
  readonly state: StateSquareKind | null;
  /** The sentence beside the state square; `null` when there is none. */
  readonly stateSentence: LineStateSentence | null;
  /** The word of its key that sends it again, `tryAgainWordOf`'s; `null` with no key. */
  readonly tryAgainWord: TryAgainWord | null;
  /** How the row is marked above the join of a room absorbed into an older one: no row is marked yet, so it has no form. */
  readonly beforeJoin: null;
}

/** A silence between two lines: the line dashed, with `ticks` ticks. */
export interface SilenceRow {
  readonly kind: "silence";
  readonly key: string;
  readonly ticks: number;
  /** How the row is marked above the join of a room absorbed into an older one, its ticks shorter among them: no row is marked yet, so it has no form. */
  readonly beforeJoin: null;
}

/** A stretch between two lines when the phone was not listening for some of the gap: the line dotted, with no ticks. */
export interface NotHeardRow {
  readonly kind: "notHeard";
  readonly key: string;
  /** How the row is marked above the join of a room absorbed into an older one: no row is marked yet, so it has no form. */
  readonly beforeJoin: null;
}

/** A line that marks a merge, a poll that opened, a shout, waves or a light, with its sentence's code. */
export type MarkerRow =
  | {
      readonly kind: "marker";
      readonly key: string;
      readonly sentence: "chat.merge.roomJoined";
      /** How many members the room that joined brought. */
      readonly count: number;
    }
  | {
      readonly kind: "marker";
      readonly key: string;
      readonly sentence:
        "chat.merge.joinedOlder" | "chat.merge.joinedOlderRenamed";
      readonly count: null;
    }
  | {
      /** A poll that opened in the room; pressing it opens the polls sheet. */
      readonly kind: "marker";
      readonly key: string;
      readonly sentence: "chat.pollOpened";
      readonly count: null;
      /** The asker as the polls panel names them: the last nickname the reader saw them have in this room; `null` when never seen here. */
      readonly nickname: string | null;
      /** The question, drawn through the reader's cuss filter. */
      readonly question: string;
      readonly pollId: string;
      /** The asker's figure in the reader's room now. */
      readonly figure: number;
      /** Whether the reader asked it. */
      readonly isOwn: boolean;
    }
  | {
      /** A shout the reader heard. */
      readonly kind: "marker";
      readonly key: string;
      readonly sentence: "chat.shout";
      readonly count: null;
      /** Who shouted, as the conversation names them now; `null` for a shout from another room. */
      readonly nickname: string | null;
      /** What was shouted, drawn through the reader's cuss filter. */
      readonly text: string;
      /** The figure of who shouted; `null` for a shout from another room. */
      readonly figure: number | null;
      readonly isOwn: boolean;
      readonly sentAtMs: number;
    }
  | {
      /** The waves that came one after another. */
      readonly kind: "marker";
      readonly key: string;
      readonly sentence: "chat.waves";
      /** How many people waved, the reader among them. */
      readonly count: number;
      /** The first two who waved and are not the reader, as the conversation names them now. */
      readonly first: string | null;
      readonly second: string | null;
      readonly isReaderIn: boolean;
      /** The figure of the first who waved and is not the reader; the reader's own when nobody else did. */
      readonly figure: number;
    }
  | {
      /** A light the room was asked for. */
      readonly kind: "marker";
      readonly key: string;
      readonly sentence: "chat.light";
      readonly count: null;
      readonly lightId: string;
      /** Who asked, as the conversation names them now. */
      readonly nickname: string;
      readonly figure: number;
      readonly isOwn: boolean;
      readonly stage: LightStage;
      /** The most who were lit at once. */
      readonly most: number;
    };

/** One row of the conversation. */
export type TranscriptRow = MessageRow | SilenceRow | NotHeardRow | MarkerRow;

/** The row at the conversation's foot, from the last line with a time to the present. */
export type TranscriptTail =
  | { readonly kind: "silence"; readonly ticks: number }
  | { readonly kind: "notHeard" };

/** Each member's figure number as the server gives it, by member key. */
export type MemberCues = Readonly<Record<string, number>>;

/**
 * The number `memberKey`'s figure is drawn from in the room `roomId`: the
 * server's, from `cues`, or the stand-in the phone works out (`memberCue`)
 * when `cues` is `null` or gives this member none.
 */
export function memberFigure(
  cues: MemberCues | null,
  roomId: string,
  memberKey: string,
): number {
  const given =
    cues !== null && Object.hasOwn(cues, memberKey)
      ? cues[memberKey]
      : undefined;
  return given ?? memberCue(roomId, memberKey);
}

/** What the rows are made from: none of it changes with the draft, the clock or the scroll. */
export interface TranscriptInput {
  readonly entries: readonly LogEntry[];
  /** The reader's room now, which every line's stand-in figure is hashed with. */
  readonly roomId: string;
  /** The reader's member key. */
  readonly you: string;
  /** The reader's own name now. */
  readonly readerName: string;
  readonly seen: SeenNicknames;
  readonly hide: WordHider;
  readonly isDense: boolean;
  readonly listening: Listening;
  /** Each member's figure number from the server; `null` while it gives none. */
  readonly cues: MemberCues | null;
  /** Whether a message can go now (`canSendOver`): a line's Try again key stands only then. */
  readonly canSend: boolean;
  /** The voice memo that plays; `null` when none does. */
  readonly playing: PlayingMemo | null;
}

/** A log line as the rows read it: a marker's row, or a message with what its row needs. */
type ReadLine =
  | { readonly kind: "marker"; readonly row: MarkerRow }
  | {
      readonly kind: "message";
      readonly key: string;
      readonly listKey: string;
      /** The sender's member key: the reader's own for the reader's lines. */
      readonly sender: string;
      readonly isOwn: boolean;
      readonly name: string;
      readonly figure: number;
      readonly sentAtMs: number | null;
      readonly text: string;
      readonly voiceMs: number | null;
      readonly voiceBars: readonly number[] | null;
      readonly voicePhase: VoicePhase | null;
      readonly state: StateSquareKind | null;
      readonly stateSentence: LineStateSentence | null;
      readonly tryAgainWord: TryAgainWord | null;
    };

function markerRow(
  key: string,
  marker: LogMarker,
  input: TranscriptInput,
): MarkerRow {
  switch (marker.code) {
    case "pollOpened":
      return {
        kind: "marker",
        key,
        sentence: "chat.pollOpened",
        count: null,
        nickname:
          input.seen.roomId === input.roomId
            ? (input.seen.byKey.get(marker.creator) ?? null)
            : null,
        question: input.hide(marker.question),
        pollId: marker.pollId,
        figure: memberFigure(input.cues, input.roomId, marker.creator),
        isOwn: marker.creator === input.you,
      };
    case "shout": {
      const { from, text, sentAtMs } = marker;
      return {
        kind: "marker",
        key,
        sentence: "chat.shout",
        count: null,
        nickname:
          from === null
            ? null
            : senderNickname({ roomId: input.roomId, ...from }, input.seen),
        text: input.hide(text),
        figure:
          from === null
            ? null
            : memberFigure(input.cues, input.roomId, from.memberKey),
        isOwn: from?.memberKey === input.you,
        sentAtMs,
      };
    }
    case "waves": {
      const others = marker.wavers.filter(
        ({ memberKey }) => memberKey !== input.you,
      );
      const nameAt = (i: number) => {
        const waver = others[i];
        return waver === undefined
          ? null
          : senderNickname({ roomId: input.roomId, ...waver }, input.seen);
      };
      return {
        kind: "marker",
        key,
        sentence: "chat.waves",
        count: marker.wavers.length,
        first: nameAt(0),
        second: nameAt(1),
        isReaderIn: others.length < marker.wavers.length,
        figure: memberFigure(
          input.cues,
          input.roomId,
          others[0]?.memberKey ?? input.you,
        ),
      };
    }
    case "light": {
      const { lightId, from, stage, most } = marker;
      return {
        kind: "marker",
        key,
        sentence: "chat.light",
        count: null,
        lightId,
        nickname: senderNickname({ roomId: input.roomId, ...from }, input.seen),
        figure: memberFigure(input.cues, input.roomId, from.memberKey),
        isOwn: from.memberKey === input.you,
        stage,
        most,
      };
    }
    case "roomJoined":
      return {
        kind: "marker",
        key,
        sentence: "chat.merge.roomJoined",
        count: marker.count,
      };
    case "joinedOlder":
      return {
        kind: "marker",
        key,
        sentence: marker.isRenamed
          ? "chat.merge.joinedOlderRenamed"
          : "chat.merge.joinedOlder",
        count: null,
      };
  }
}

/**
 * The word of the key under the reader's own line `line` that sends it
 * again: "Try again" for a line sent to the reader's room now, and "Send to
 * this room" for one sent to another room, carried from the room left
 * through a move, no room or a merge alike, since a press sends it to the
 * people here. Returns `null`, with no key, for a line `mayTryAgain` does not
 * allow, or while no message can go.
 */
function tryAgainWordOf(
  line: OwnEntry,
  input: TranscriptInput,
): TryAgainWord | null {
  if (!input.canSend || !mayTryAgain(line)) {
    return null;
  }
  return line.roomId === input.roomId ? "line.tryAgain" : "line.sendToThisRoom";
}

/** The reader's own line not yet delivered, with its state. */
function ownLine(
  input: TranscriptInput,
  line: OwnEntry,
  state: StateSquareKind,
  stateSentence: LineStateSentence,
): ReadLine {
  return {
    kind: "message",
    key: line.token,
    listKey: line.token,
    sender: input.you,
    isOwn: true,
    name: input.readerName,
    figure: memberFigure(input.cues, input.roomId, input.you),
    sentAtMs: null,
    text: input.hide(line.text),
    voiceMs: null,
    voiceBars: null,
    voicePhase: null,
    state,
    stateSentence,
    tryAgainWord: tryAgainWordOf(line, input),
  };
}

function readLine(entry: LogEntry, input: TranscriptInput): ReadLine {
  switch (entry.kind) {
    case "marker":
      return {
        kind: "marker",
        row: markerRow(entry.key, entry.marker, input),
      };
    case "delivered": {
      const { message, isOwn } = entry;
      const sender = isOwn ? input.you : message.memberKey;
      return {
        kind: "message",
        key: message.id,
        listKey: isOwn ? message.token : message.id,
        sender,
        isOwn,
        name: isOwn ? input.readerName : senderNickname(message, input.seen),
        figure: memberFigure(input.cues, input.roomId, sender),
        sentAtMs: message.sentAtMs,
        text: input.hide(message.text),
        voiceMs: null,
        voiceBars: null,
        voicePhase: null,
        state: null,
        stateSentence: null,
        tryAgainWord: null,
      };
    }
    case "voice": {
      const { memo, isOwn, isGone } = entry;
      const sender = isOwn ? input.you : memo.memberKey;
      const { playing } = input;
      return {
        kind: "message",
        key: memo.memoId,
        listKey: memo.memoId,
        sender,
        isOwn,
        name: isOwn ? input.readerName : senderNickname(memo, input.seen),
        figure: memberFigure(input.cues, input.roomId, sender),
        sentAtMs: memo.sentAtMs,
        text: "",
        voiceMs: memo.durationMs,
        voiceBars: memo.bars,
        voicePhase: isGone
          ? "gone"
          : playing?.memoId === memo.memoId
            ? playing.phase
            : "ready",
        state: null,
        stateSentence: null,
        tryAgainWord: null,
      };
    }
    case "pending":
      return ownLine(input, entry, "pending", "chat.pending");
    case "sent":
      return ownLine(input, entry, "sent", "chat.sent");
    case "notDelivered":
      return ownLine(input, entry, "notDelivered", "chat.notDelivered");
    case "refused":
      return ownLine(input, entry, "refused", `chat.refused.${entry.code}`);
  }
}

/** `rows` with each row equal to one of `previous` replaced by that same object; `previous` itself when every row is. */
function reusing(
  rows: readonly TranscriptRow[],
  previous: readonly TranscriptRow[],
): readonly TranscriptRow[] {
  const byKey = new Map(previous.map((row) => [row.key, row]));
  let isAllReused = rows.length === previous.length;
  const reused = rows.map((row, i) => {
    const before = byKey.get(row.key);
    if (before !== undefined && isSameFields(row, before)) {
      if (previous[i] !== before) {
        isAllReused = false;
      }
      return before;
    }
    isAllReused = false;
    return row;
  });
  return isAllReused ? previous : reused;
}

/**
 * The conversation's rows from the log's lines. A row equal to one of
 * `previous` is returned as that same object, and `previous` itself when
 * nothing changed.
 */
export function transcriptRows(
  input: TranscriptInput,
  previous: readonly TranscriptRow[] = [],
): readonly TranscriptRow[] {
  const rows: TranscriptRow[] = [];
  let lastSender: string | null = null;
  let lastAtMs: number | null = null;
  let hasMessage = false;
  for (const entry of input.entries) {
    const line = readLine(entry, input);
    if (line.kind === "marker") {
      rows.push(line.row);
      lastSender = null;
      continue;
    }
    let isAfterBreak = false;
    if (line.sentAtMs !== null && lastAtMs !== null) {
      if (wasNotHeard(input.listening, lastAtMs, line.sentAtMs)) {
        rows.push({
          kind: "notHeard",
          key: `notHeard:${line.key}`,
          beforeJoin: null,
        });
        isAfterBreak = true;
      } else {
        const ticks = silenceTicks(silenceGapMs(lastAtMs, line.sentAtMs));
        if (ticks > 0) {
          rows.push({
            kind: "silence",
            key: `silence:${line.key}`,
            ticks,
            beforeJoin: null,
          });
          isAfterBreak = true;
        }
      }
    }
    const isFirst = !hasMessage;
    rows.push({
      kind: "message",
      key: line.key,
      listKey: line.listKey,
      sender: line.sender,
      isOwn: line.isOwn,
      isHead: isFirst || isAfterBreak || line.sender !== lastSender,
      isDense: input.isDense,
      name: line.name,
      figure: line.figure,
      sentAtMs: line.sentAtMs,
      isTimeShown:
        !input.isDense && line.sentAtMs !== null && (isFirst || isAfterBreak),
      text: line.text,
      voiceMs: line.voiceMs,
      voiceBars: line.voiceBars,
      voicePhase: line.voicePhase,
      state: line.state,
      stateSentence: line.stateSentence,
      tryAgainWord: line.tryAgainWord,
      beforeJoin: null,
    });
    hasMessage = true;
    lastSender = line.sender;
    if (line.sentAtMs !== null) {
      lastAtMs = line.sentAtMs;
    }
  }
  return reusing(rows, previous);
}

/** The foot's not-heard stretch, one object for every foot that shows one. */
const NOT_HEARD_TAIL: TranscriptTail = { kind: "notHeard" };

/** The foot's silence of each number of ticks, one object for each, at `ticks - 1`. */
const SILENCE_TAILS: readonly TranscriptTail[] = Array.from(
  { length: SILENCE.mostTicks },
  (_, i) => ({ kind: "silence", ticks: i + 1 }),
);

/**
 * `listening` as the foot reads it at `nowMs`: a stretch still open counts
 * once it has lasted as long as a silence needs (`silenceTicks`), and is left
 * out before, so a drop shorter than that draws what the foot would draw
 * without it. `listening` itself when nothing is left out.
 */
function heardAtFoot(listening: Listening, nowMs: number): Listening {
  const last = listening.stretches[listening.stretches.length - 1];
  if (
    last === undefined ||
    last.toMs !== null ||
    silenceTicks(silenceGapMs(last.fromMs, nowMs)) > 0
  ) {
    return listening;
  }
  return { ...listening, stretches: listening.stretches.slice(0, -1) };
}

/**
 * The row at the conversation's foot: the stretch not heard, or the quiet,
 * from the last line with a time to `nowMs`, by the server's clock. A stretch
 * still open stands at the foot only once it has lasted as long as a
 * silence needs; a stretch that ended does however short. Returns `null`
 * when no line has a time, or when the quiet is too short to draw. The same
 * foot is always the same object.
 */
export function transcriptTail(input: {
  readonly entries: readonly LogEntry[];
  readonly listening: Listening;
  readonly nowMs: number;
}): TranscriptTail | null {
  let lastAtMs: number | null = null;
  for (const entry of input.entries) {
    lastAtMs = lineSentAtMs(entry) ?? lastAtMs;
  }
  if (lastAtMs === null) {
    return null;
  }
  if (
    wasNotHeard(
      heardAtFoot(input.listening, input.nowMs),
      lastAtMs,
      input.nowMs,
    )
  ) {
    return NOT_HEARD_TAIL;
  }
  const ticks = silenceTicks(silenceGapMs(lastAtMs, input.nowMs));
  return ticks > 0 ? (SILENCE_TAILS[ticks - 1] ?? null) : null;
}
