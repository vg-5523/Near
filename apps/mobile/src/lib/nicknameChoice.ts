/**
 * Whether the reader may ask for another nickname, and what each answer
 * becomes (the room names spec, rule 3). The chat screen asks it to turn the
 * control on or off, and the hook asks it before asking the server and when the
 * answer comes, so the two cannot disagree.
 *
 * A request is never sent again by itself: one that was not answered in time
 * may still have been handled, and sending it again would spend a change the
 * reader did not ask for.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { RequestReply } from "@proximity/shared/protocol";
import { isConnectionStopped, type ConnectionState } from "./socketClient";
import type { RequestOutcome } from "./socketClient";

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

/** Where the control stands for one room. */
export interface AnotherState {
  /** Whether a request is on its way. */
  readonly isAsking: boolean;
  /** The room the server last answered `NO_MORE` for; `null` before any. */
  readonly noMoreRoomId: string | null;
}

/** The control before any request. */
export const NO_REQUEST: AnotherState = { isAsking: false, noMoreRoomId: null };

/**
 * Whether the reader may ask for another nickname in the room `roomId`: not
 * with no room, not with no usable connection, not while a request is on its
 * way, and not after `NO_MORE` for that room.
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
    !ask.state.isAsking &&
    ask.state.noMoreRoomId !== ask.roomId
  );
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

/** The control once a request sent for the room `roomId` has ended with `result`. */
export function afterAnother(
  state: AnotherState,
  roomId: string,
  result: AnotherResult,
): AnotherState {
  return {
    isAsking: false,
    noMoreRoomId: result === "NO_MORE" ? roomId : state.noMoreRoomId,
  };
}
