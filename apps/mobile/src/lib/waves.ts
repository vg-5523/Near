/**
 * Waving at the room (`docs/specs/016-wave.md`): whether the reader may, and
 * how the waves of one line are told.
 */

import {
  waveChanged,
  waveState,
  type EventPayload,
  type WaveState,
} from "@proximity/shared/protocol";
import type { FeatureStateSource } from "./featureStateKeeper";
import type { RequestOutcome } from "./socketClient";

/** A wave as the server tells the room of it. */
export type HeardWave = EventPayload<"wave:waved">;

/** Who waved, under the nickname they had then. */
export interface Waver {
  readonly memberKey: string;
  readonly nickname: string;
}

/** Where the server's word on when the reader may wave again comes from. */
export const WAVES_SOURCE: FeatureStateSource<WaveState> = {
  follow: (client, keep) => client.on(waveChanged.name, keep),
  ask: async (client, roomId) => {
    const outcome = await client.request(waveState.name, { roomId });
    return outcome.isDelivered && outcome.reply.ok ? outcome.reply.data : null;
  },
};

/** Why a wave did not go through, as the wording module names it. */
export type WaveFault =
  "wave.offline" | "wave.notAnswered" | "wave.tooSoon" | "wave.notTaken";

/** What to tell the reader of their wave; `null` when it went through. */
export function waveFaultOf(
  outcome: RequestOutcome<"wave:send">,
): WaveFault | null {
  if (!outcome.isDelivered) {
    return "wave.notAnswered";
  }
  if (outcome.reply.ok) {
    return null;
  }
  return outcome.reply.code === "TOO_SOON" ? "wave.tooSoon" : "wave.notTaken";
}
