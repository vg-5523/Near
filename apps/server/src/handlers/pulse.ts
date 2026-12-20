/**
 * A room's pulse (`docs/specs/017-room-pulse.md`): whoever comes into a room
 * is told how many messages were sent in it lately, since they are shown none
 * of them.
 *
 * Owns: whom it is told, and when. Delegates: the count, to `pulseStore.ts`.
 */

import { pulseState, type Pulse } from "@proximity/shared/protocol";
import { handle, type FeatureFactory } from "../feature.ts";
import { PULSE_WINDOW_MS, PulseStore } from "../hello/pulseStore.ts";

/** Tells whoever comes into a room how lively it has been. */
export const pulseFeature: FeatureFactory = ({ rooms, clock }) => {
  const store = new PulseStore();
  const pulseFor = (roomId: string, reader: string): Pulse => ({
    roomId,
    messages: store.count(
      roomId,
      clock.now(),
      (memberKey) => !rooms.hasSilenced(reader, memberKey),
    ),
    windowMs: PULSE_WINDOW_MS,
  });
  rooms.listen("pulse", {
    messageDelivered({ roomId, memberKey, sentAtMs }) {
      store.beat(roomId, memberKey, sentAtMs);
    },
    roomsChanged({ atMs, moves, ended }) {
      for (const { roomId, into } of ended) {
        store.roomEnded(roomId, into[0] ?? null, atMs);
      }
      for (const { memberKey, to } of moves) {
        if (to !== null) {
          rooms.sendToMember(
            memberKey,
            "pulse:changed",
            pulseFor(to, memberKey),
          );
        }
      }
    },
  });
  return {
    name: "pulse",
    requests: [
      handle(pulseState, ({ userId }, { roomId }) => {
        const asker = rooms.askerIn(userId, roomId);
        return asker === null
          ? { ok: false, code: "WRONG_ROOM" }
          : { ok: true, data: pulseFor(roomId, asker.memberKey) };
      }),
    ],
  };
};
