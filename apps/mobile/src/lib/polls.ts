/**
 * Room polls on the app (`docs/specs/005-room-polls.md`): the feature's state
 * source for `useFeatureState`, when a refused poll could be asked, the
 * notice an answer is told as and the room it is filed under, the final
 * counts shown for a while after a poll closes, and a poll as the reader is
 * shown it, its question and answers drawn through their cuss filter
 * (`pollAsShown`).
 *
 * Times the server sends are its own clock's. The app counts from them with
 * the server time its last welcome carried, so a phone whose clock is off
 * still says how long until something happens. A wait is kept as the instant
 * it lifts, worked out again each time the room's polls are told
 * (`refreshNotice`), and worded from the present each time it is shown.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 *
 * Owns: how an answer becomes a notice, which room it is shown in, which
 * answer is the newest, which closed polls are shown, and how a poll's texts
 * are drawn through the reader's filter.
 */

import {
  MIN_POLL_ANSWERS,
  pollChangedEvent,
  pollState,
  type ClosedPoll,
  type CommonCode,
  type OpenPoll,
  type PollCloseRefusalCode,
  type PollCreateRefusalCode,
  type PollsState,
  type PollVoteRefusalCode,
} from "@proximity/shared/protocol";
import type { WordHider } from "./cussFilter";
import type { FeatureStateSource } from "./featureStateKeeper";
import type { ConnectionSnapshot, RequestOutcome } from "./socketClient";

/** The polls' state source: `poll:changed`, and `poll:state` to catch up. A module-level constant, as `useFeatureState` needs. */
export const POLLS_SOURCE: FeatureStateSource<PollsState> = {
  follow: (client, keep) => client.on(pollChangedEvent.name, keep),
  ask: async (client, roomId) => {
    const outcome = await client.request(pollState.name, { roomId });
    return outcome.isDelivered && outcome.reply.ok ? outcome.reply.data : null;
  },
};

/** The server's time now, from the last welcome; the phone's own time before any. */
export function serverNowMs(
  lastWelcome: ConnectionSnapshot["lastWelcome"],
  phoneNowMs: number,
): number {
  return lastWelcome === null
    ? phoneNowMs
    : lastWelcome.serverTimeMs + (phoneNowMs - lastWelcome.receivedAtMs);
}

/**
 * When a room holding these open polls will have fewer than `max`, if no
 * creator closes one early (spec 005, rule 11, default e); `null` when it
 * already has fewer.
 */
export function placeFreeAtMs(
  polls: readonly OpenPoll[],
  max: number,
): number | null {
  const closings = polls.map((poll) => poll.closesAtMs).sort((a, b) => a - b);
  return closings[polls.length - max] ?? null;
}

/**
 * When the reader may open a poll again in this room: the latest close among
 * the polls of theirs open there, since a merge can carry in a second one;
 * `null` when they have none open there.
 */
function ownPollsCloseAtMs(
  polls: readonly OpenPoll[],
  you: string,
): number | null {
  const own = polls
    .filter((poll) => poll.creator === you)
    .map((poll) => poll.closesAtMs);
  return own.length === 0 ? null : Math.max(...own);
}

/** A request that got no reply in time: it may or may not have been handled. */
export type NotDelivered = "notDelivered";

/**
 * What a member is told after asking for a poll, voting or closing one went
 * wrong: which request, its code, and for a limit, the limit or the instant
 * it lifts.
 */
export type PollNotice =
  | {
      readonly kind: "create";
      readonly code: PollCreateRefusalCode | CommonCode | NotDelivered;
      /** When it lifts, by the server's clock, for `ROOM_FULL` and `ALREADY_OPEN`; `null` when not known or not about one. */
      readonly liftsAtMs: number | null;
      /** The limit that stopped the poll; `null` when not known or not about one. */
      readonly limit: number | null;
    }
  | {
      readonly kind: "vote";
      readonly code: PollVoteRefusalCode | CommonCode | NotDelivered;
    }
  | {
      readonly kind: "close";
      readonly code: PollCloseRefusalCode | CommonCode | NotDelivered;
    };

/** The limit a refusal of `poll:create` is about; `null` when it is about none, or the room's limits are not known. */
function limitOf(
  code: PollCreateRefusalCode | CommonCode,
  state: PollsState | null,
): number | null {
  if (code === "TOO_FEW_ANSWERS") {
    return MIN_POLL_ANSWERS;
  }
  const limits = state?.limits;
  switch (code) {
    case "ROOM_FULL":
      return limits?.maxOpenPolls ?? null;
    case "QUESTION_TOO_LONG":
      return limits?.questionMax ?? null;
    case "ANSWER_TOO_LONG":
      return limits?.answerMax ?? null;
    case "TOO_MANY_ANSWERS":
      return limits?.maxOptions ?? null;
    default:
      return null;
  }
}

/** The notice for the outcome of `poll:create`; `null` when the poll opened. The instant it lifts comes from the room's polls as the app holds them. */
export function createNotice(
  outcome: RequestOutcome<"poll:create">,
  held: { readonly state: PollsState | null; readonly you: string | null },
): PollNotice | null {
  if (!outcome.isDelivered) {
    return {
      kind: "create",
      code: "notDelivered",
      liftsAtMs: null,
      limit: null,
    };
  }
  if (outcome.reply.ok) {
    return null;
  }
  const { code } = outcome.reply;
  const { state, you } = held;
  let liftsAtMs: number | null = null;
  if (state !== null && code === "ROOM_FULL") {
    liftsAtMs = placeFreeAtMs(state.polls, state.limits.maxOpenPolls);
  } else if (state !== null && you !== null && code === "ALREADY_OPEN") {
    liftsAtMs = ownPollsCloseAtMs(state.polls, you);
  }
  return { kind: "create", code, liftsAtMs, limit: limitOf(code, state) };
}

/** The notice for the outcome of `poll:vote`; `null` when the vote counted. */
export function voteNotice(
  outcome: RequestOutcome<"poll:vote">,
): PollNotice | null {
  if (!outcome.isDelivered) {
    return { kind: "vote", code: "notDelivered" };
  }
  return outcome.reply.ok ? null : { kind: "vote", code: outcome.reply.code };
}

/** The notice for the outcome of `poll:close`; `null` when the poll closed. */
export function closeNotice(
  outcome: RequestOutcome<"poll:close">,
): PollNotice | null {
  if (!outcome.isDelivered) {
    return { kind: "close", code: "notDelivered" };
  }
  return outcome.reply.ok ? null : { kind: "close", code: outcome.reply.code };
}

/** The last answer filed: its notice, the room it is shown in, and which request it answered. */
export interface NoticeBook {
  /** The room the notice is shown in; `null` with none filed. */
  readonly roomId: string | null;
  readonly notice: PollNotice | null;
  /** The number of the request it answered; requests are numbered as they are sent. */
  readonly request: number;
}

/** Nothing filed. */
export const NO_NOTICE: NoticeBook = { roomId: null, notice: null, request: 0 };

/**
 * Files an answer. An answer to a request sent before the one last filed is
 * dropped, so a late "not delivered" never replaces a newer outcome. A
 * refusal for the wrong room and a request with no answer are filed under the
 * room held when the answer arrives: the room state that moved the member
 * comes before the refusal, so the room the request named is already left.
 * Every other answer is filed under the room the request named.
 */
export function fileAnswer(
  book: NoticeBook,
  answer: {
    readonly request: number;
    readonly sentRoomId: string;
    readonly heldRoomId: string | null;
    readonly notice: PollNotice | null;
  },
): NoticeBook {
  if (answer.request < book.request) {
    return book;
  }
  const { notice } = answer;
  const isAboutNow =
    notice !== null &&
    (notice.code === "WRONG_ROOM" || notice.code === "notDelivered");
  return {
    roomId: isAboutNow ? answer.heldRoomId : answer.sentRoomId,
    notice,
    request: answer.request,
  };
}

/** The notice to show in the room held now; `null` for another room, none, or a wait that has lifted. */
export function shownNotice(
  book: NoticeBook,
  roomId: string | null,
  nowMs: number,
): PollNotice | null {
  const { notice } = book;
  if (notice === null || roomId === null || book.roomId !== roomId) {
    return null;
  }
  const hasLifted =
    notice.kind === "create" &&
    notice.liftsAtMs !== null &&
    notice.liftsAtMs <= nowMs;
  return hasLifted ? null : notice;
}

/**
 * The book with its wait brought up to date from the room's polls as now
 * told (spec 005, rule 11, case 18): a "room full" or "already open" notice
 * takes the wait the open polls give now when it is sooner, and goes when
 * they give none, as when a poll closed early and freed a place, or a later
 * one, since the wait told has then lifted in between. A wait is only ever
 * shortened or dropped. Every other notice, a notice of another room, and a
 * book with no polls known for its room, is returned as it is.
 */
export function refreshNotice(
  book: NoticeBook,
  held: { readonly state: PollsState | null; readonly you: string | null },
): NoticeBook {
  const { notice } = book;
  const { state, you } = held;
  if (
    notice?.kind !== "create" ||
    state === null ||
    state.roomId !== book.roomId
  ) {
    return book;
  }
  let liftsAtMs: number | null;
  if (notice.code === "ROOM_FULL") {
    liftsAtMs = placeFreeAtMs(state.polls, state.limits.maxOpenPolls);
  } else if (notice.code === "ALREADY_OPEN" && you !== null) {
    liftsAtMs = ownPollsCloseAtMs(state.polls, you);
  } else {
    return book;
  }
  // A wait later than the one told means it lifted in between, unseen: a
  // place was free, or the reader's poll closed, before another took its place.
  const hasLiftedSince =
    liftsAtMs !== null &&
    notice.liftsAtMs !== null &&
    liftsAtMs > notice.liftsAtMs;
  if (liftsAtMs === null || hasLiftedSince) {
    return { ...book, notice: null };
  }
  return liftsAtMs === notice.liftsAtMs
    ? book
    : { ...book, notice: { ...notice, liftsAtMs } };
}

/** Whether Ask can be pressed: a request can be sent and none of the reader's own is out. */
export function canAsk(state: {
  readonly canSend: boolean;
  readonly isAsking: boolean;
}): boolean {
  return state.canSend && !state.isAsking;
}

/**
 * Claims the close of a poll as it is pressed (spec 005, case 16): `true`
 * and the poll marked as closing when no close of it by the reader is out,
 * `false` and nothing changed when one is. Checked at the press, since a
 * second press can arrive before the render that turns the button off.
 */
export function claimClose(closing: Set<string>, pollId: string): boolean {
  if (closing.has(pollId)) {
    return false;
  }
  closing.add(pollId);
  return true;
}

/** Releases a claimed close once its request is answered, or not answered in time. */
export function releaseClose(closing: Set<string>, pollId: string): void {
  closing.delete(pollId);
}

/** Whether a poll's Close can be pressed: a request can be sent and the reader's own close of it is not out. */
export function canClose(
  state: { readonly canSend: boolean; readonly closing: ReadonlySet<string> },
  pollId: string,
): boolean {
  return state.canSend && !state.closing.has(pollId);
}

/** How many final counts are kept: no room holds more open polls than this would ever show. */
const KEPT_CLOSINGS = 20;

/** The final counts kept, with one more, the newest last. */
export function keepClosing(
  kept: readonly ClosedPoll[],
  poll: ClosedPoll,
): readonly ClosedPoll[] {
  return [...kept, poll].slice(-KEPT_CLOSINGS);
}

/**
 * The final counts to show in the room held: those that closed in it within
 * `showForMs` (the poll length, default d) of now, by the server's clock,
 * oldest first. None with no room.
 */
export function shownClosings(
  kept: readonly ClosedPoll[],
  roomId: string | null,
  nowMs: number,
  showForMs: number,
): readonly ClosedPoll[] {
  return kept.filter(
    (poll) => poll.roomId === roomId && nowMs - poll.closedAtMs < showForMs,
  );
}

/**
 * A poll, open or closed, as the reader is shown it: its question and each
 * answer drawn through the reader's cuss filter (spec 006, rule 6), their
 * own poll included (spec 006, default c). Everything else is as told, and
 * nothing that is sent, voted on or counted is changed: a vote names its
 * answer by place, never by text.
 */
export function pollAsShown<P extends OpenPoll | ClosedPoll>(
  poll: P,
  hide: WordHider,
): P {
  return {
    ...poll,
    question: hide(poll.question),
    answers: poll.answers.map((answer) => ({
      ...answer,
      text: hide(answer.text),
    })),
  };
}
