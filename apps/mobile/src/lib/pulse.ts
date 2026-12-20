/**
 * How lively the room has been lately, as the server counts it and as the
 * card that stands after coming in says it (`docs/specs/017-room-pulse.md`).
 */

import {
  pulseChanged,
  pulseState,
  type Pulse,
} from "@proximity/shared/protocol";
import type { FeatureStateSource } from "./featureStateKeeper";

/** Where the count comes from: told as the reader comes in, and asked for after a connection. */
export const PULSE_SOURCE: FeatureStateSource<Pulse> = {
  follow: (client, keep) => client.on(pulseChanged.name, keep),
  ask: async (client, roomId) => {
    const outcome = await client.request(pulseState.name, { roomId });
    return outcome.isDelivered && outcome.reply.ok ? outcome.reply.data : null;
  },
};

/** Which sentence tells the pulse: of a room with no message lately, one too young to have had one says so. */
export function pulseSentence(
  { messages, windowMs }: Pulse,
  roomAgeMs: number,
): "pulse.lately" | "pulse.quiet" | "pulse.new" {
  return messages > 0
    ? "pulse.lately"
    : roomAgeMs < windowMs
      ? "pulse.new"
      : "pulse.quiet";
}
