/**
 * A wave (`docs/specs/016-wave.md`): a member's hello to the room, with no
 * words, told once to whoever is there.
 *
 * Owns: whom it is told, and its ids. Delegates: the wait between two, to
 * `waveTimes.ts`.
 */

import {
  waveSend,
  waveState,
  type WaveState,
} from "@proximity/shared/protocol";
import { handle, type FeatureFactory } from "../feature.ts";
import { WAVE_COOLDOWN_MS, WaveTimes } from "../hello/waveTimes.ts";

/** Lets a member say hello with one press, once in a while. */
export const wavesFeature: FeatureFactory = ({ rooms, clock, scheduler }) => {
  const times = new WaveTimes();
  const startMs = clock.now();
  let nextNumber = 1;
  const stateFor = (roomId: string, memberKey: string): WaveState => ({
    roomId,
    nextAtMs: times.nextAtMs(memberKey, clock.now()),
  });
  rooms.listen("waves", {
    roomsChanged({ moves }) {
      for (const { memberKey, to } of moves) {
        if (to !== null) {
          rooms.sendToMember(
            memberKey,
            "wave:changed",
            stateFor(to, memberKey),
          );
        }
      }
    },
  });
  scheduler.every(WAVE_COOLDOWN_MS, () => {
    times.forgetExpired(clock.now());
    return Promise.resolve();
  });
  return {
    name: "waves",
    requests: [
      handle(waveState, ({ userId }, { roomId }) => {
        const asker = rooms.askerIn(userId, roomId);
        return asker === null
          ? { ok: false, code: "WRONG_ROOM" }
          : { ok: true, data: stateFor(roomId, asker.memberKey) };
      }),
      handle(waveSend, ({ userId }, { roomId }) => {
        const asker = rooms.askerIn(userId, roomId);
        const sender = asker?.room.members.find(
          ({ memberKey }) => memberKey === asker.memberKey,
        );
        if (sender === undefined) {
          return { ok: false, code: "WRONG_ROOM" };
        }
        const { memberKey, nickname } = sender;
        const sentAtMs = clock.now();
        if (times.nextAtMs(memberKey, sentAtMs) !== null) {
          return { ok: false, code: "TOO_SOON" };
        }
        times.waved(memberKey, sentAtMs);
        rooms.sendToRoom(roomId, "wave:waved", {
          id: `${String(startMs)}-${String(nextNumber++)}`,
          roomId,
          sentAtMs,
          memberKey,
          nickname,
        });
        rooms.sendToMember(
          memberKey,
          "wave:changed",
          stateFor(roomId, memberKey),
        );
        return { ok: true, data: {} };
      }),
    ],
  };
};
