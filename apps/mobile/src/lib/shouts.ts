/**
 * Shout on the app's side (`docs/specs/012-shout.md`): where the reader's
 * shouts stand, what the page they are written on says, and the words for a
 * shout that did not go out.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 *
 * Owns: whether a text may be shouted now, and how many characters it has
 * left.
 */

import {
  shoutChangedEvent,
  shoutState,
  type ShoutState,
} from "@proximity/shared/protocol";
import { countCodePoints } from "@proximity/shared";
import type { FeatureStateSource } from "./featureStateKeeper";
import type { RequestOutcome } from "./socketClient";

/** Shout's state event and its catch-up request. */
export const SHOUTS_SOURCE: FeatureStateSource<ShoutState> = {
  follow: (client, keep) => client.on(shoutChangedEvent.name, keep),
  ask: async (client, roomId) => {
    const outcome = await client.request(shoutState.name, { roomId });
    return outcome.isDelivered && outcome.reply.ok ? outcome.reply.data : null;
  },
};

/** The sentence that tells why a shout did not go out. */
export type ShoutFault =
  | "shout.notAnswered"
  | "shout.tooSoon"
  | "shout.roomChanged"
  | "shout.notTaken";

/** Why the shout `outcome` answers did not go out; `null` when it did. */
export function shoutFaultOf(
  outcome: RequestOutcome<"shout:send">,
): ShoutFault | null {
  if (!outcome.isDelivered) {
    return "shout.notAnswered";
  }
  if (outcome.reply.ok) {
    return null;
  }
  switch (outcome.reply.code) {
    case "TOO_SOON":
      return "shout.tooSoon";
    case "WRONG_ROOM":
      return "shout.roomChanged";
    case "OFF":
    case "EMPTY":
    case "TOO_LONG":
    case "UNSHOWN_CHARACTER":
    case "INVALID_PAYLOAD":
    case "UNKNOWN_REQUEST":
    case "INTERNAL":
      return "shout.notTaken";
  }
}

/** A shout as it is written: one line, since a line break cannot be shouted. */
export function oneLine(text: string): string {
  return text.replace(/\s*[\r\n\t]+\s*/gu, " ");
}

/** Where a shout being written stands. */
export interface ShoutStanding {
  /** How many more characters it may have; under 0 when it has too many. */
  readonly left: number;
  /** How long until the reader may shout again; `null` when they may now. */
  readonly waitMs: number | null;
  /** Whether it can go now. */
  readonly canGo: boolean;
}

/** Where `text` stands at `nowMs`, by the server's clock. */
export function shoutStanding(
  shouts: Pick<ShoutState, "maxLength" | "nextAtMs">,
  text: string,
  nowMs: number,
): ShoutStanding {
  const left = shouts.maxLength - countCodePoints(text.trim());
  const waitMs =
    shouts.nextAtMs === null || shouts.nextAtMs <= nowMs
      ? null
      : shouts.nextAtMs - nowMs;
  return {
    left,
    waitMs,
    canGo: waitMs === null && left >= 0 && text.trim() !== "",
  };
}
