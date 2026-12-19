/**
 * Spec 013's cases that the server holds (`docs/specs/013-pause.md`), on the
 * real server with scripted clients and a clock the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  ORIGIN,
  spot,
  startScene,
  type RoomScene,
  type SceneOptions,
} from "../testing/roomScene.ts";

let scenes: RoomScene[] = [];

async function start(options: SceneOptions = {}): Promise<RoomScene> {
  const scene = await startScene(options);
  scenes.push(scene);
  return scene;
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

describe("spec 013: pausing", () => {
  it("spec 013 case 1: a person who pauses leaves at the next calculation, and the others are told only that a member left", async () => {
    const scene = await start();
    const formed = await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN);
    const since = await scene.mark();
    expect(await scene.client("Ada").request("room:pause", {})).toEqual({
      ok: true,
      data: {},
    });
    await scene.elapse(scene.tickMs);
    const own = (await scene.statesSince("Ada", since)).at(-1);
    expect(own?.reason).toBe("left");
    expect(own?.room).toBe(null);
    expect(own?.nearby).toBe(null);
    const told = await scene.statesSince("Ben", since);
    expect(told).toHaveLength(1);
    expect(told[0]?.left).toEqual([scene.keyIn(formed, "Ada")]);
    expect(scene.namesIn(told[0] ?? { room: null })).toEqual(["Ben", "Cy"]);
    expect(Object.keys(told[0] ?? {}).sort()).toEqual(
      Object.keys(formed).sort(),
    );
    expect(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 013 case 2: pausing twice, or with no report kept, is answered the same, and the next report comes back with another nickname", async () => {
    const scene = await start();
    await scene.open("Ada");
    const pause = () => scene.client("Ada").request("room:pause", {});
    expect(await pause()).toEqual({ ok: true, data: {} });
    const formed = await scene.roomAt(["Ben", "Cy"], ORIGIN);
    await scene.report("Ada", spot(30, 0));
    await scene.tick();
    const before = await scene.report("Ada");
    expect(before.room?.id).toBe(formed.room?.id);
    const name = scene.nicknameIn(before, "Ada");
    await pause();
    await pause();
    await scene.elapse(scene.tickMs);
    expect((await scene.report("Ada")).room).toBe(null);
    await scene.tick();
    const back = await scene.report("Ada");
    expect(back.room?.id).toBe(formed.room?.id);
    expect(scene.nicknameIn(back, "Ada")).not.toBe(name);
    expect(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 013 case 3: nothing sent while a person is paused reaches them", async () => {
    const scene = await start();
    const roomId =
      (await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN)).room?.id ?? "";
    await scene.client("Ada").request("room:pause", {});
    await scene.elapse(scene.tickMs);
    const since = await scene.mark();
    expect((await scene.send("Ben", roomId, "still here")).ok).toBe(true);
    expect(await scene.messagesSince("Cy", since)).toHaveLength(1);
    expect(await scene.messagesSince("Ada", since)).toEqual([]);
    expect(await scene.send("Ada", roomId, "from a pause")).toEqual({
      ok: false,
      code: "NO_ROOM",
    });
    expect(await scene.endOfCaseProblems()).toEqual([]);
  });
});
