/**
 * Whether the reader may ask for another nickname, and what each answer
 * becomes and shows (spec 004, rule 3). The chat screen asks it what to show,
 * and the hook asks it before asking the server and when the answer comes, so
 * the two cannot disagree.
 *
 * A request is never sent again by itself: one that was not answered in time
 * may still have been handled, and sending it again would spend a change the
 * reader did not ask for.
 *
 * An answer is filed under the room id the request was sent with, not the room
 * the reader is in when it comes. `NO_MORE` holds for that room while the chat
 * screen stays mounted, as the server's count lasts as long as the room. Any other
 * result is shown only during the stay it was made in: a stay is one run of
 * room states with the same room id, so leaving a room and coming back is a
 * new stay, and an old sentence does not come back beside a new nickname.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { RequestReply } from "@proximity/shared/protocol";
import {
  isConnectionStopped,
  type ConnectionState,
  type RequestOutcome,
} from "./socketClient";

/** A refusal code of `nickname:another`, the common ones included. */
export type AnotherRefusalCode = Extract<
  RequestReply<"nickname:another">,
  { ok: false }
>["code"];

/**
 * What became of a request for another nickname.
 *
 * `changed`: the server gave another, and the room state that shows it has
 * come or is coming. `notDelivered`: no answer came in time, so it may or may
 * not have been handled. Otherwise the code it was refused with.
 */
export type AnotherResult = "changed" | "notDelivered" | AnotherRefusalCode;

/** One stay in a room: the room id, `null` for none, and a number that rises each time the room id changes. */
export interface Stay {
  readonly roomId: string | null;
  readonly number: number;
}

/** The stay before any room state. */
export const FIRST_STAY: Stay = { roomId: null, number: 0 };

/** The stay once the reader's room id is `roomId`: the same stay while it is unchanged, the next one when it changes. */
export function followRoom(stay: Stay, roomId: string | null): Stay {
  return roomId === stay.roomId ? stay : { roomId, number: stay.number + 1 };
}

/** Where the control stands, across every room. */
export interface AnotherState {
  /** The stay a request on its way was sent in; `null` when none is on its way. */
  readonly asking: Stay | null;
  /** Every room the server has answered `NO_MORE` for. */
  readonly noMoreRoomIds: ReadonlySet<string>;
  /** The last answer, and the stay its request was sent in; `null` before any. */
  readonly last: { readonly stay: Stay; readonly result: AnotherResult } | null;
}

/** The control before any request. */
export const NO_REQUEST: AnotherState = {
  asking: null,
  noMoreRoomIds: new Set(),
  last: null,
};

/**
 * Whether the reader may ask for another nickname in the room `roomId`: not
 * with no room, not with no usable connection, not while a request is on its
 * way, and not in a room the server has said no more for.
 */
export function canAskAnother(ask: {
  /** The reader's room id; `null` when they have none. */
  readonly roomId: string | null;
  /** The connection's state; `null` when the app has no server. */
  readonly connectionState: ConnectionState | null;
  readonly state: AnotherState;
}): boolean {
  return (
    ask.roomId !== null &&
    ask.connectionState !== null &&
    !isConnectionStopped(ask.connectionState) &&
    ask.state.asking === null &&
    !ask.state.noMoreRoomIds.has(ask.roomId)
  );
}

/**
 * Whether a request is on its way in `stay`: one sent in another stay is
 * not, though it still holds the control off until its answer comes.
 */
export function isAskingIn(state: AnotherState, stay: Stay): boolean {
  return state.asking !== null && state.asking.number === stay.number;
}

/** The control once a request has been sent in `stay`, marked before it goes out. */
export function startAsking(state: AnotherState, stay: Stay): AnotherState {
  return { ...state, asking: stay };
}

/** What a request's outcome becomes. */
export function anotherResult(
  outcome: RequestOutcome<"nickname:another">,
): AnotherResult {
  if (!outcome.isDelivered) {
    return "notDelivered";
  }
  return outcome.reply.ok ? "changed" : outcome.reply.code;
}

/** The control once the request sent in `sent` has ended with `result`, filed under the room it was sent for. */
export function afterAnother(
  state: AnotherState,
  sent: Stay,
  result: AnotherResult,
): AnotherState {
  const noMoreRoomIds =
    result === "NO_MORE" && sent.roomId !== null
      ? new Set([...state.noMoreRoomIds, sent.roomId])
      : state.noMoreRoomIds;
  return { asking: null, noMoreRoomIds, last: { stay: sent, result } };
}

/**
 * The result to show in `stay`: `NO_MORE` in a room the server said no more
 * for; otherwise the last answer when its request was sent in this same stay;
 * otherwise nothing. Returns `null` when there is nothing to say, as after
 * `changed`, whose room state already shows the new nickname.
 */
export function shownResult(
  state: AnotherState,
  stay: Stay,
): Exclude<AnotherResult, "changed"> | null {
  if (stay.roomId !== null && state.noMoreRoomIds.has(stay.roomId)) {
    return "NO_MORE";
  }
  const last = state.last;
  // A stay's number is never used again, in this room or another.
  if (
    last === null ||
    last.result === "changed" ||
    last.stay.number !== stay.number
  ) {
    return null;
  }
  return last.result;
}

/** How a shown result reads: a warning when it may have worked, a refusal when it did not. */
export function resultTone(
  result: Exclude<AnotherResult, "changed">,
): "warning" | "refusal" {
  return result === "notDelivered" ? "warning" : "refusal";
}
