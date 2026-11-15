/**
 * What changed for the reader between the room state before the newest and
 * the newest, and how the room page tells it: a card over the conversation's
 * foot, quiet rows at the conversation's foot, and the page of a room that
 * ended.
 *
 * The page notes each room state it holds (`noteRoomState`), and the record
 * keeps the newest, so the next one is told against it. What a room state
 * tells, against the one before:
 * - a room after none: the reader joined it;
 * - another room, not by a merge: the reader moved, with the reader's name
 *   in the room before;
 * - no room after a room: the room ended for the reader. The phone cannot
 *   tell a room that ended from one the reader walked away from, and the
 *   words do not say which;
 * - the same room: who arrived and who left, by its members before and now,
 *   and whether the reader's own name changed;
 * - another room by a merge, the room before among `mergedFrom`: nothing,
 *   since the log's marker line tells it; and in a merge into the reader's
 *   room (`joined`), nobody arrived, since the marker counts them, and the
 *   quiet rows of a change before it go, since the marker stands after them.
 * The first room state noted has none before it, so it tells only what its
 * own fields say: a room `entered` is joined, and a `members` state tells who
 * arrived and left. A reply, as the first answer after the page opens, tells
 * nothing: the reader may have been in that room all along.
 *
 * What stands, and for how long:
 * - The card tells the newest change that has one (joined, moved, renamed),
 *   until the reader closes it or another room replaces or ends it. While no
 *   card stands and the reader is the room's only member, the card says so,
 *   and cannot be closed. A joined card states the number of others now, and
 *   gives way to the alone card while nobody else is in the room.
 * - The quiet rows tell the newest change of who is here (arrived and left,
 *   the reader moved here, the reader joined here) at the conversation's
 *   foot, until a message is delivered that was sent after the change was
 *   noted: from then on the talk is newer than the change, and a row under it
 *   would say otherwise. A poll's line carries no time, so one added after
 *   the change leaves the rows standing under it until a message comes. While
 *   the moved card stands it carries the reader's names, and the moved row
 *   only its drawing.
 * - The page of a room that ended stands while the reader has no room and
 *   the page with no room would say nobody is near, in its place.
 *
 * A figure of the room before is the stand-in number (`memberCue`) of that
 * room: the server's numbers (`cues`) are those of the reader's room now.
 *
 * Owns: the record of what changed, and how each change is told.
 * Delegates: a figure's number to `memberFigure`, the reader's name to
 * `readerNickname`, a member who left's name to the names seen in the room.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { Room, RoomState } from "@proximity/shared/protocol";
import type {
  BeforeRoomPart,
  BeforeRoomSentence,
  ConnectionLine,
} from "./beforeRoomPage";
import { lineSentAtMs } from "./listening";
import { memberCue } from "./memberCue";
import { readerNickname, type SeenNicknames } from "./memberList";
import type { LogEntry } from "./messageLog";
import { memberFigure, type MemberCues } from "./transcriptRows";

/** The reader in a room they are no longer in: the room's id, and the reader's member key and name there. */
export interface ReaderBefore {
  readonly roomId: string;
  readonly you: string;
  readonly name: string;
}

/** A change a card tells. */
type CardChange =
  | { readonly kind: "joined" }
  | { readonly kind: "moved"; readonly before: ReaderBefore }
  | { readonly kind: "renamed" };

/** A change quiet rows tell. */
type QuietChange =
  | {
      readonly kind: "members";
      /** Member keys, in the room's order. */
      readonly arrived: readonly string[];
      readonly left: readonly string[];
    }
  | { readonly kind: "moved"; readonly before: ReaderBefore }
  | { readonly kind: "joined" };

/** What the page has noted of the reader's room states: the newest, and what it tells of the changes. */
export interface RoomChange {
  /** The newest room state noted, which the next is told against; `null` before any. */
  readonly last: RoomState | null;
  /** The newest change a card tells, in the room it was told in; `null` with none. */
  readonly card: {
    readonly change: CardChange;
    readonly roomId: string;
    readonly isClosed: boolean;
  } | null;
  /** The newest change quiet rows tell, in the room it was told in, and when it was noted by the server's clock; `null` with none. */
  readonly quiet: {
    readonly change: QuietChange;
    readonly roomId: string;
    readonly atMs: number;
  } | null;
  /** The reader in the room that ended, while they have no room since; `null` otherwise. */
  readonly ended: ReaderBefore | null;
}

/** The record before any room state is noted. */
export const NO_CHANGE: RoomChange = {
  last: null,
  card: null,
  quiet: null,
  ended: null,
};

/** What one room state tells against the one before. */
type Telling =
  | { readonly kind: "nothing" }
  | { readonly kind: "ended"; readonly before: ReaderBefore }
  | { readonly kind: "merged" }
  | { readonly kind: "joined"; readonly roomId: string }
  | {
      readonly kind: "moved";
      readonly roomId: string;
      readonly before: ReaderBefore;
    }
  | {
      readonly kind: "same";
      readonly roomId: string;
      readonly isRenamed: boolean;
      /** Whether a room merged into this one, which the log's marker line tells. */
      readonly isMergedIn: boolean;
      readonly arrived: readonly string[];
      readonly left: readonly string[];
    };

const NOTHING: Telling = { kind: "nothing" };
const JOINED = { kind: "joined" } as const;
const RENAMED = { kind: "renamed" } as const;

function readerBefore(state: RoomState, room: Room): ReaderBefore {
  return {
    roomId: room.id,
    you: state.you,
    name: readerNickname(room, state.you) ?? "",
  };
}

/** The member keys of `room` that are not among `others`, in the room's order. */
function keysNotIn(room: Room, others: Room): readonly string[] {
  const keys = new Set(others.members.map((member) => member.memberKey));
  return room.members
    .map((member) => member.memberKey)
    .filter((key) => !keys.has(key));
}

/** What the first room state noted tells by its own fields, with no room state before it. */
function tellingOfFirst(next: RoomState, room: Room): Telling {
  switch (next.reason) {
    case "entered":
      return { kind: "joined", roomId: room.id };
    case "members":
      return {
        kind: "same",
        roomId: room.id,
        isRenamed: false,
        isMergedIn: next.joined.length > 0,
        arrived: next.joined.length > 0 ? [] : next.arrived,
        left: next.left,
      };
    case "reply":
    case "merged":
    case "left":
      return NOTHING;
  }
}

/** What `next` tells against `before`, the room state noted before it. */
function tellingOf(before: RoomState | null, next: RoomState): Telling {
  const room = next.room;
  const was = before?.room ?? null;
  if (room === null) {
    return before === null || was === null
      ? NOTHING
      : { kind: "ended", before: readerBefore(before, was) };
  }
  if (before === null) {
    return tellingOfFirst(next, room);
  }
  if (was === null) {
    return { kind: "joined", roomId: room.id };
  }
  if (was.id !== room.id) {
    return next.mergedFrom.includes(was.id)
      ? { kind: "merged" }
      : { kind: "moved", roomId: room.id, before: readerBefore(before, was) };
  }
  return {
    kind: "same",
    roomId: room.id,
    isRenamed:
      readerNickname(was, before.you) !== readerNickname(room, next.you),
    isMergedIn: next.joined.length > 0,
    arrived: next.joined.length > 0 ? [] : keysNotIn(room, was),
    left: keysNotIn(was, room),
  };
}

/**
 * The record with `next` noted at `atMs`, by the server's clock: what it
 * tells against the room state noted before it, and `next` kept to tell the
 * next one against. `change` itself when `next` is the one noted last.
 */
export function noteRoomState(
  change: RoomChange,
  next: RoomState | null,
  atMs: number,
): RoomChange {
  if (next === change.last) {
    return change;
  }
  if (next === null) {
    return NO_CHANGE;
  }
  const telling = tellingOf(change.last, next);
  switch (telling.kind) {
    case "nothing":
      return { ...change, last: next };
    case "ended":
      return { last: next, card: null, quiet: null, ended: telling.before };
    case "merged":
      return { ...NO_CHANGE, last: next };
    case "joined":
      return {
        last: next,
        card: { change: JOINED, roomId: telling.roomId, isClosed: false },
        quiet: { change: JOINED, roomId: telling.roomId, atMs },
        ended: null,
      };
    case "moved": {
      const moved = { kind: "moved", before: telling.before } as const;
      return {
        last: next,
        card: { change: moved, roomId: telling.roomId, isClosed: false },
        quiet: { change: moved, roomId: telling.roomId, atMs },
        ended: null,
      };
    }
    case "same": {
      const { roomId, arrived, left } = telling;
      const hasPeople = arrived.length > 0 || left.length > 0;
      return {
        last: next,
        card: telling.isRenamed
          ? { change: RENAMED, roomId, isClosed: false }
          : change.card,
        quiet: hasPeople
          ? { change: { kind: "members", arrived, left }, roomId, atMs }
          : telling.isMergedIn
            ? null
            : change.quiet,
        ended: null,
      };
    }
  }
}

/** The record with its card closed; `change` itself when it has no card open. */
export function closeCard(change: RoomChange): RoomChange {
  return change.card === null || change.card.isClosed
    ? change
    : { ...change, card: { ...change.card, isClosed: true } };
}

/** A person as a change shows them: the number their figure is drawn from, and their name. */
export interface ChangePerson {
  readonly figure: number;
  readonly name: string;
}

/** The card that tells a change of room, with what it shows beside its sentence. */
export type ChangeCardPart =
  | {
      readonly sentence: "change.joined";
      /** How many members of the room are not the reader, away ones among them. */
      readonly others: number;
      readonly isClosable: true;
    }
  | {
      readonly sentence: "change.moved";
      /** The reader in the room before, struck, beside the reader now. */
      readonly was: ChangePerson;
      readonly now: ChangePerson;
      readonly isClosable: true;
    }
  | {
      readonly sentence: "change.renamed";
      readonly now: ChangePerson;
      readonly isClosable: true;
    }
  | { readonly sentence: "change.alone"; readonly isClosable: false };

/** A quiet row at the conversation's foot. */
export type QuietRow =
  | {
      /** Who arrived, or who left. */
      readonly kind: "arrived" | "left";
      /** Their names, when one or two came or went and each name is known; `null` when the sentence gives their count. */
      readonly names: readonly string[] | null;
      readonly count: number;
      /** The numbers of the first `QUIET_FIGURES` figures, in the room's order. */
      readonly figures: readonly number[];
    }
  | {
      /** The reader moved here from another room. */
      readonly kind: "moved";
      /** The reader's name before, struck, and now; `null` while the card carries them. */
      readonly names: { readonly was: string; readonly now: string } | null;
      /** The reader's figure now. */
      readonly figure: number;
    }
  | {
      /** The reader joined this room. */
      readonly kind: "joined";
      readonly name: string;
      readonly figure: number;
    };

/** The page of a room that ended, in place of the page with nobody near. */
export interface RoomEndedPart {
  readonly headline: "change.roomEnded";
  /** The reader in the room that ended. */
  readonly was: ChangePerson;
  /** The sentence the page with nobody near would carry under its headline. */
  readonly sub: BeforeRoomSentence | null;
  /** The connection's line; `null` when it says nothing. */
  readonly connection: ConnectionLine | null;
}

/** The most figures a quiet row draws; the sentence carries the count. */
export const QUIET_FIGURES = 6;

/** The most people a quiet row names; from one more, the sentence gives their count. */
const MOST_NAMED = 2;

/** What a change is drawn from in the reader's room now. */
export interface ChangeInput {
  readonly change: RoomChange;
  readonly room: Room;
  readonly you: string;
  readonly cues: MemberCues | null;
}

const ALONE: ChangeCardPart = { sentence: "change.alone", isClosable: false };

function readerNow({ room, you, cues }: ChangeInput): ChangePerson {
  return {
    figure: memberFigure(cues, room.id, you),
    name: readerNickname(room, you) ?? "",
  };
}

function readerThen(before: ReaderBefore): ChangePerson {
  return { figure: memberCue(before.roomId, before.you), name: before.name };
}

/** The card open in the room now; `null` when it is closed, there is none, or it was told in another room. */
function openCard(input: ChangeInput): CardChange | null {
  const card = input.change.card;
  return card !== null && !card.isClosed && card.roomId === input.room.id
    ? card.change
    : null;
}

/**
 * The card over the conversation's foot: the newest change's while it is
 * open, else that the reader is the room's only member. Returns `null` when
 * neither stands.
 */
export function changeCardOf(input: ChangeInput): ChangeCardPart | null {
  const others = input.room.members.length - 1;
  const card = openCard(input);
  switch (card?.kind) {
    case "joined":
      if (others > 0) {
        return { sentence: "change.joined", others, isClosable: true };
      }
      break;
    case "moved":
      return {
        sentence: "change.moved",
        was: readerThen(card.before),
        now: readerNow(input),
        isClosable: true,
      };
    case "renamed":
      return {
        sentence: "change.renamed",
        now: readerNow(input),
        isClosable: true,
      };
    case undefined:
      break;
  }
  return others === 0 ? ALONE : null;
}

/** Whether a message delivered in `entries` was sent after `atMs`, by the server's clock. */
function hasLineAfter(entries: readonly LogEntry[], atMs: number): boolean {
  return entries.some((entry) => (lineSentAtMs(entry) ?? atMs) > atMs);
}

/** A member's name in `room`, or the last seen in it once they have left; `null` when neither is known. */
function nameOf(key: string, room: Room, seen: SeenNicknames): string | null {
  const member = room.members.find((each) => each.memberKey === key);
  if (member !== undefined) {
    return member.nickname;
  }
  return seen.roomId === room.id ? (seen.byKey.get(key) ?? null) : null;
}

/** The row that tells who arrived or who left; `null` when nobody did. */
function peopleRow(
  kind: "arrived" | "left",
  keys: readonly string[],
  input: QuietInput,
): QuietRow | null {
  if (keys.length === 0) {
    return null;
  }
  const names = keys.map((key) => nameOf(key, input.room, input.seen));
  const known = names.filter((name) => name !== null);
  return {
    kind,
    names:
      keys.length <= MOST_NAMED && known.length === keys.length ? known : null,
    count: keys.length,
    figures: keys
      .slice(0, QUIET_FIGURES)
      .map((key) => memberFigure(input.cues, input.room.id, key)),
  };
}

/** What the quiet rows are drawn from in the reader's room now. */
export interface QuietInput extends ChangeInput {
  readonly entries: readonly LogEntry[];
  readonly seen: SeenNicknames;
}

/**
 * The quiet rows at the conversation's foot, telling the newest change of who
 * is here. Returns `null` when there is none, it was told in another room, or
 * a message sent after it has been delivered.
 */
export function quietRowsOf(input: QuietInput): readonly QuietRow[] | null {
  const quiet = input.change.quiet;
  if (
    quiet === null ||
    quiet.roomId !== input.room.id ||
    hasLineAfter(input.entries, quiet.atMs)
  ) {
    return null;
  }
  const { change } = quiet;
  switch (change.kind) {
    case "members": {
      const rows = [
        peopleRow("arrived", change.arrived, input),
        peopleRow("left", change.left, input),
      ].filter((row) => row !== null);
      return rows.length === 0 ? null : rows;
    }
    case "moved": {
      const now = readerNow(input);
      return [
        {
          kind: "moved",
          names:
            openCard(input)?.kind === "moved"
              ? null
              : { was: change.before.name, now: now.name },
          figure: now.figure,
        },
      ];
    }
    case "joined": {
      const now = readerNow(input);
      return [{ kind: "joined", name: now.name, figure: now.figure }];
    }
  }
}

/**
 * The page of a room that ended, from the page with no room that would stand
 * in its place: its sentence and connection's line are that page's. Returns
 * `null` unless a room ended for the reader and that page says nobody is
 * near.
 */
export function roomEndedOf(
  change: RoomChange,
  beforeRoom: BeforeRoomPart,
): RoomEndedPart | null {
  const ended = change.ended;
  if (ended === null || beforeRoom.state !== "nobodyNear") {
    return null;
  }
  return {
    headline: "change.roomEnded",
    was: readerThen(ended),
    sub: beforeRoom.sub,
    connection: beforeRoom.connection,
  };
}
