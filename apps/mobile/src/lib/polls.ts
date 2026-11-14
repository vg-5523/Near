/**
 * Room polls on the app (`docs/specs/005-room-polls.md`): the feature's state
 * source for `useFeatureState`, how long until a refused poll could be
 * asked, the notice a refusal is told as, and the final counts shown for a
 * while after a poll closes.
 *
 * Times the server sends are its own clock's. The app counts from them with
 * the server time its last welcome carried, so a phone whose clock is off
 * still says how long until something happens.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 *
 * Owns: how a refusal or a failure becomes a notice, and which closed polls
 * are shown.
 */

import {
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
 * How long until a room holding these open polls has fewer than `max`, if no
 * creator closes one early (spec 005, rule 11, default e). 0 when it already
 * has fewer.
 */
export function placeFreeInMs(
  polls: readonly OpenPoll[],
  max: number,
  nowMs: number,
): number {
  const closings = polls.map((poll) => poll.closesAtMs).sort((a, b) => a - b);
  const freeing = closings[polls.length - max];
  return freeing === undefined ? 0 : Math.max(0, freeing - nowMs);
}

/** How long until the reader's own open poll in the room closes; `null` when they have none open there. */
export function ownPollClosesInMs(
  polls: readonly OpenPoll[],
  you: string,
  nowMs: number,
): number | null {
  const own = polls.find((poll) => poll.creator === you);
  return own === undefined ? null : Math.max(0, own.closesAtMs - nowMs);
}

/** A request that got no reply in time: it may or may not have been handled. */
export type NotDelivered = "notDelivered";

/**
 * What a member is told after asking for a poll, voting or closing one went
 * wrong: which request, its code, and for a limit, the limit or how long
 * until it lifts.
 */
export type PollNotice =
  | {
      readonly kind: "create";
      readonly code: PollCreateRefusalCode | CommonCode | NotDelivered;
      /** How long until it lifts, for `ROOM_FULL` and `ALREADY_OPEN`; `null` for the rest. */
      readonly waitMs: number | null;
      /** The limit that stopped the poll, for the codes about a limit; `null` for the rest. */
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

/** The limit a refusal of `poll:create` is about, from the limits the room's state carries; `null` for a code not about one. */
function limitOf(
  code: PollCreateRefusalCode | CommonCode,
  state: PollsState,
  minAnswers: number,
): number | null {
  switch (code) {
    case "ROOM_FULL":
      return state.limits.maxOpenPolls;
    case "QUESTION_TOO_LONG":
      return state.limits.questionMax;
    case "ANSWER_TOO_LONG":
      return state.limits.answerMax;
    case "TOO_MANY_ANSWERS":
      return state.limits.maxOptions;
    case "TOO_FEW_ANSWERS":
      return minAnswers;
    default:
      return null;
  }
}

/**
 * The notice for the outcome of `poll:create`; `null` when the poll opened.
 * The wait is counted from the room's polls as the app holds them now.
 */
export function createNotice(
  outcome: RequestOutcome<"poll:create">,
  held: { readonly state: PollsState | null; readonly you: string | null },
  nowMs: number,
  minAnswers: number,
): PollNotice | null {
  if (!outcome.isDelivered) {
    return { kind: "create", code: "notDelivered", waitMs: null, limit: null };
  }
  if (outcome.reply.ok) {
    return null;
  }
  const { code } = outcome.reply;
  const { state, you } = held;
  let waitMs: number | null = null;
  if (state !== null && code === "ROOM_FULL") {
    waitMs = placeFreeInMs(state.polls, state.limits.maxOpenPolls, nowMs);
  } else if (state !== null && you !== null && code === "ALREADY_OPEN") {
    waitMs = ownPollClosesInMs(state.polls, you, nowMs);
  }
  return {
    kind: "create",
    code,
    waitMs,
    limit: state === null ? null : limitOf(code, state, minAnswers),
  };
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

/** A poll's final count as the app received it, and when, by the server's clock. */
export interface ReceivedClosing {
  readonly poll: ClosedPoll;
  readonly receivedAtMs: number;
}

/** How many final counts are kept: no room holds more open polls than this would ever show. */
export const KEPT_CLOSINGS = 20;

/** The closings kept, with one more, the newest last. */
export function keepClosing(
  kept: readonly ReceivedClosing[],
  poll: ClosedPoll,
  receivedAtMs: number,
): readonly ReceivedClosing[] {
  return [...kept, { poll, receivedAtMs }].slice(-KEPT_CLOSINGS);
}

/**
 * The final counts to show in the room held: those told for it within
 * `showForMs` (the poll length, default d), oldest first. None with no room.
 */
export function shownClosings(
  kept: readonly ReceivedClosing[],
  roomId: string | null,
  nowMs: number,
  showForMs: number,
): readonly ClosedPoll[] {
  return kept
    .filter(
      (each) =>
        each.poll.roomId === roomId && nowMs - each.receivedAtMs < showForMs,
    )
    .map((each) => each.poll);
}
