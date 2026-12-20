/**
 * Lighting up together (`docs/specs/018-light-up.md`): how the room's light
 * stands for the reader.
 */

import {
  lightChanged,
  lightState,
  type LightState,
} from "@proximity/shared/protocol";
import type { FeatureStateSource } from "./featureStateKeeper";
import type { RequestOutcome } from "./socketClient";

/** Where the room's light comes from. */
export const LIGHT_SOURCE: FeatureStateSource<LightState> = {
  follow: (client, keep) => client.on(lightChanged.name, keep),
  ask: async (client, roomId) => {
    const outcome = await client.request(lightState.name, { roomId });
    return outcome.isDelivered && outcome.reply.ok ? outcome.reply.data : null;
  },
};

/** How far a light has come, as its line in the conversation tells it. */
export type LightStage = "asking" | "lit" | "over";

/** Where the reader stands with the light that is asked for or on. */
export type LightAnswer = "none" | "yes" | "no";

/**
 * The state without what the reader is not to see: a light asked for by
 * somebody they silenced, unless they have said yes to it themselves.
 */
export function lightHeard(
  state: LightState | null,
  silenced: ReadonlySet<string>,
): LightState | null {
  return state?.light != null &&
    !state.light.isYours &&
    silenced.has(state.light.from.memberKey)
    ? { ...state, light: null }
    : state;
}

/** Why an ask or an answer did not go through, as the wording module names it. */
export type LightFault =
  | "light.offline"
  | "light.notAnswered"
  | "light.tooSoon"
  | "light.alreadyAsked"
  | "light.ended"
  | "light.notTaken";

/** What to tell the reader of what they sent; `null` when it went through. */
export function lightFaultOf(
  outcome: RequestOutcome<"light:ask" | "light:answer">,
): LightFault | null {
  if (!outcome.isDelivered) {
    return "light.notAnswered";
  }
  if (outcome.reply.ok) {
    return null;
  }
  switch (outcome.reply.code) {
    case "TOO_SOON":
      return "light.tooSoon";
    case "ALREADY_ASKED":
      return "light.alreadyAsked";
    case "ENDED":
    case "WRONG_ROOM":
      return "light.ended";
    case "OFF":
    case "INVALID_PAYLOAD":
    case "UNKNOWN_REQUEST":
    case "INTERNAL":
      return "light.notTaken";
  }
}
