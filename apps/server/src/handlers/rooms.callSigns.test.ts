/**
 * Spec 014's cases on the real server (`docs/specs/014-room-call-signs.md`),
 * with scripted clients and a clock the test drives. How a call sign is drawn
 * and rests is `rooms/callSignStore.test.ts`.
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  FAR_AWAY,
  ORIGIN,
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

describe("spec 014: a room's call sign", () => {
  it("spec 014 case 1: every member is told the same one, it outlasts who comes and goes, and no other room has it", async () => {
    const scene = await start();
    const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
    const callSign = formed.room?.callSign;
    expect(callSign).toMatch(/^[A-Z][A-Za-z-]+ [1-9][0-9]?$/u);
    expect((await scene.report("Ben")).room?.callSign).toBe(callSign);
    const other = await scene.roomAt(["Dee", "Eve"], FAR_AWAY);
    expect(other.room?.callSign).not.toBe(callSign);

    await scene.arrive({ Cy: ORIGIN });
    await scene.tick();
    expect((await scene.report("Cy")).room?.callSign).toBe(callSign);
    await scene.move({ Ada: FAR_AWAY });
    await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);
    expect((await scene.report("Ben")).room?.callSign).toBe(callSign);
    expect((await scene.report("Ada")).room?.callSign).toBe(
      other.room?.callSign,
    );
    expect(await scene.endOfCaseProblems()).toEqual([]);
  });
});
