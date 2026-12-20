/**
 * Spec 018's cases that the server holds (`docs/specs/018-light-up.md`), named
 * `spec 018 case <n>`, on the real server with scripted clients and a clock
 * the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  LIGHT_COLOURS,
  lightChanged,
  type LightState,
} from "@proximity/shared/protocol";
import { LIGHT_SETTINGS } from "../light/lightStore.ts";
import { ORIGIN, startScene, type RoomScene } from "../testing/roomScene.ts";

const CASE_MS = 60_000;

let scenes: RoomScene[] = [];

async function start(isLightOn = true): Promise<RoomScene> {
  const scene = await startScene({ config: { isLightOn } });
  scenes.push(scene);
  return scene;
}

async function roomOf(scene: RoomScene, names: string[]): Promise<string> {
  return (await scene.roomAt(names, ORIGIN)).room?.id ?? "";
}

function ask(scene: RoomScene, name: string, roomId: string) {
  return scene.client(name).request("light:ask", { roomId });
}

/** How the room's light stands, asked for by `name`. */
async function stateOf(
  scene: RoomScene,
  name: string,
  roomId: string,
): Promise<LightState> {
  const reply = await scene.client(name).request("light:state", { roomId });
  if (!reply.ok) {
    throw new Error(`light:state was refused with ${reply.code}.`);
  }
  return reply.data;
}

async function answer(
  scene: RoomScene,
  name: string,
  roomId: string,
  isYes: boolean,
) {
  const lightId = (await stateOf(scene, name, roomId)).light?.id ?? "1-99";
  return scene.client(name).request("light:answer", { roomId, lightId, isYes });
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

describe("spec 018: lighting up", () => {
  it(
    "spec 018 case 1: the room is told who asks and that nobody is lit yet; the asker's own yes counts",
    async () => {
      const scene = await start();
      const state = await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN);
      const roomId = state.room?.id ?? "";
      const since = await scene.mark();
      expect(await ask(scene, "Ada", roomId)).toEqual({ ok: true, data: {} });
      for (const name of ["Ada", "Ben"]) {
        const told = await scene.eventsOf(name, lightChanged, since);
        expect(told, name).toHaveLength(1);
        expect(told[0]?.light).toEqual({
          id: expect.any(String) as string,
          from: {
            memberKey: scene.keyOf("Ada"),
            nickname: scene.nicknameIn(state, "Ada"),
          },
          colour: name === "Ada" ? (expect.any(Number) as number) : null,
          isLit: false,
          count: 1,
          isYours: name === "Ada",
          endsAtMs: scene.now() + LIGHT_SETTINGS.waitMs,
        });
        expect(told[0]?.light?.colour ?? 0).toBeLessThan(LIGHT_COLOURS);
      }
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 018 case 2: a second yes lights both for a minute, others may join, and at the minute it is out for everybody with how many there were",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ada", "Ben", "Cy", "Dee"]);
      await ask(scene, "Ada", roomId);
      await scene.elapse(20_000);
      expect((await answer(scene, "Ben", roomId, true)).ok).toBe(true);
      const litAt = scene.now();
      expect((await stateOf(scene, "Ada", roomId)).light).toMatchObject({
        isLit: true,
        count: 2,
        isYours: true,
        endsAtMs: litAt + LIGHT_SETTINGS.litMs,
      });
      await scene.elapse(30_000);
      await answer(scene, "Cy", roomId, true);
      expect((await stateOf(scene, "Dee", roomId)).light).toMatchObject({
        count: 3,
        isYours: false,
        endsAtMs: litAt + LIGHT_SETTINGS.litMs,
      });
      const since = await scene.mark();
      await scene.elapse(29_999);
      expect((await stateOf(scene, "Dee", roomId)).light).not.toBe(null);
      await scene.elapse(1);
      for (const name of ["Ada", "Dee"]) {
        const told = await scene.eventsOf(name, lightChanged, since);
        expect(told.at(-1)?.light, name).toBe(null);
        expect(told.at(-1)?.last?.most, name).toBe(3);
      }
    },
    CASE_MS,
  );

  it(
    "spec 018 case 3: with nobody else saying yes the question lapses in a minute and nobody was lit",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ada", "Ben"]);
      await ask(scene, "Ada", roomId);
      await scene.elapse(LIGHT_SETTINGS.waitMs);
      const state = await stateOf(scene, "Ben", roomId);
      expect(state.light).toBe(null);
      expect(state.last?.most).toBe(0);
      expect(await answer(scene, "Ben", roomId, true)).toEqual({
        ok: false,
        code: "ENDED",
      });
    },
    CASE_MS,
  );

  it(
    "spec 018 case 4: nobody is ever lit alone, whether the other goes dark or leaves the room",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ada", "Ben", "Cy"]);
      await ask(scene, "Ada", roomId);
      await answer(scene, "Ben", roomId, true);
      await answer(scene, "Cy", roomId, true);
      await answer(scene, "Cy", roomId, false);
      expect((await stateOf(scene, "Cy", roomId)).light).toMatchObject({
        isLit: true,
        count: 2,
        isYours: false,
      });
      expect((await scene.client("Ben").request("room:pause", {})).ok).toBe(
        true,
      );
      await scene.elapse(scene.tickMs);
      const state = await stateOf(scene, "Ada", roomId);
      expect(state.light).toBe(null);
      expect(state.last?.most).toBe(3);
    },
    CASE_MS,
  );

  it(
    "spec 018 case 5: a room is asked once in ten minutes, by whoever it is, and not while it is asked",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ada", "Ben"]);
      const askedAt = scene.now();
      await ask(scene, "Ada", roomId);
      const refused = async () => {
        const reply = await ask(scene, "Ben", roomId);
        return reply.ok ? "ok" : reply.code;
      };
      expect(await refused()).toBe("ALREADY_ASKED");
      await scene.elapse(LIGHT_SETTINGS.waitMs);
      expect(await refused()).toBe("TOO_SOON");
      expect((await stateOf(scene, "Ben", roomId)).nextAtMs).toBe(
        askedAt + LIGHT_SETTINGS.restMs,
      );
      await scene.elapse(LIGHT_SETTINGS.restMs - LIGHT_SETTINGS.waitMs);
      expect((await stateOf(scene, "Ben", roomId)).nextAtMs).toBe(null);
      expect(await refused()).toBe("ok");
    },
    CASE_MS,
  );

  it(
    "spec 018 case 6: who comes in while it is lit is told, and may say yes; nobody is told who did",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ada", "Ben"]);
      await ask(scene, "Ada", roomId);
      await answer(scene, "Ben", roomId, true);
      await scene.arrive({ Cy: ORIGIN });
      await scene.advance(2 * scene.tickMs);
      const told = await scene.eventsOf("Cy", lightChanged, null);
      expect(told.at(-1)?.light).toMatchObject({ isLit: true, count: 2 });
      expect(JSON.stringify(told)).not.toContain(scene.keyOf("Ben"));
      expect((await answer(scene, "Cy", roomId, true)).ok).toBe(true);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 018 case 7: a server it is off on refuses it, says it is off, and tells nobody anything",
    async () => {
      const scene = await start(false);
      const roomId = await roomOf(scene, ["Ada", "Ben"]);
      expect(await ask(scene, "Ada", roomId)).toEqual({
        ok: false,
        code: "OFF",
      });
      expect((await stateOf(scene, "Ada", roomId)).isOn).toBe(false);
      expect(await scene.eventsOf("Ben", lightChanged, null)).toEqual([]);
    },
    CASE_MS,
  );
});
