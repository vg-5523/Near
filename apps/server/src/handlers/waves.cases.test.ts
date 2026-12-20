/**
 * Spec 016's cases that the server holds (`docs/specs/016-wave.md`), named
 * `spec 016 case <n>`, on the real server with scripted clients and a clock
 * the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import { waveChanged, waveWaved } from "@proximity/shared/protocol";
import { WAVE_COOLDOWN_MS } from "../hello/waveTimes.ts";
import {
  ORIGIN,
  spot,
  startScene,
  type RoomScene,
} from "../testing/roomScene.ts";

const CASE_MS = 60_000;

let scenes: RoomScene[] = [];

async function start(): Promise<RoomScene> {
  const scene = await startScene();
  scenes.push(scene);
  return scene;
}

function wave(scene: RoomScene, name: string, roomId: string) {
  return scene.client(name).request("wave:send", { roomId });
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

describe("spec 016: waving", () => {
  it(
    "spec 016 case 1: everyone in the room is told who waved, the sender too, and nobody in another room",
    async () => {
      const scene = await start();
      const state = await scene.roomAt(["Ada", "Ben"], ORIGIN);
      const roomId = state.room?.id ?? "";
      await scene.roomAt(["Cy", "Dee"], spot(5_000, 0));
      const since = await scene.mark();
      expect(await wave(scene, "Ada", roomId)).toEqual({ ok: true, data: {} });
      for (const name of ["Ada", "Ben"]) {
        expect(await scene.eventsOf(name, waveWaved, since), name).toEqual([
          {
            id: expect.any(String) as string,
            roomId,
            sentAtMs: scene.now(),
            memberKey: scene.keyOf("Ada"),
            nickname: scene.nicknameIn(state, "Ada"),
          },
        ]);
      }
      expect(await scene.eventsOf("Cy", waveWaved, since)).toEqual([]);
      expect(await scene.eventsOf("Ada", waveChanged, since)).toEqual([
        { roomId, nextAtMs: scene.now() + WAVE_COOLDOWN_MS },
      ]);
      expect(await scene.eventsOf("Ben", waveChanged, since)).toEqual([]);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 016 case 2: a member waves once in five minutes, and another member's wave is their own",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ada", "Ben"], ORIGIN)).room?.id ?? "";
      expect((await wave(scene, "Ada", roomId)).ok).toBe(true);
      expect(await wave(scene, "Ada", roomId)).toEqual({
        ok: false,
        code: "TOO_SOON",
      });
      expect((await wave(scene, "Ben", roomId)).ok).toBe(true);
      await scene.elapse(WAVE_COOLDOWN_MS - 1);
      expect((await wave(scene, "Ada", roomId)).ok).toBe(false);
      await scene.elapse(1);
      const reply = await scene.client("Ada").request("wave:state", { roomId });
      expect(reply).toEqual({ ok: true, data: { roomId, nextAtMs: null } });
      expect((await wave(scene, "Ada", roomId)).ok).toBe(true);
    },
    CASE_MS,
  );

  it(
    "spec 016 case 3: whoever comes in is told that they may wave, and a room one is not in is refused",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ada", "Ben"], ORIGIN)).room?.id ?? "";
      expect(await scene.eventsOf("Ben", waveChanged, null)).toEqual([
        { roomId, nextAtMs: null },
      ]);
      expect(await wave(scene, "Ada", "1-99")).toEqual({
        ok: false,
        code: "WRONG_ROOM",
      });
    },
    CASE_MS,
  );
});
