/**
 * Spec 010's cases that the server holds (`docs/specs/010-silence-a-person.md`),
 * on the real server with scripted clients and a clock the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  FAR_AWAY,
  ORIGIN,
  startScene,
  withoutReader,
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

function ask(
  scene: RoomScene,
  name: string,
  roomId: string,
  silence: { readonly memberKey: string; readonly isSilenced: boolean },
) {
  return scene.client(name).request("member:silence", { roomId, ...silence });
}

describe("spec 010: silencing a person", () => {
  it("spec 010 case 1: the asker alone is told, at once, and everyone's messages still go to everyone", async () => {
    const scene = await start();
    const roomId = (await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN)).room?.id;
    const ben = scene.keyOf("Ben");
    const since = await scene.mark();
    expect(
      await ask(scene, "Ada", roomId ?? "", {
        memberKey: ben,
        isSilenced: true,
      }),
    ).toEqual({ ok: true, data: {} });

    const told = await scene.statesSince("Ada", since);
    expect(told.map(({ reason, silenced }) => ({ reason, silenced }))).toEqual([
      { reason: "members", silenced: [ben] },
    ]);
    expect(await scene.statesSince("Ben", since)).toEqual([]);
    expect(await scene.statesSince("Cy", since)).toEqual([]);

    // What Ben is told from then on is what it would have been: nothing in it differs from Cy's.
    const toBen = await scene.report("Ben");
    const toCy = await scene.report("Cy");
    expect(toBen.silenced).toEqual([]);
    expect(withoutReader(toBen)).toEqual(withoutReader(toCy));
    expect(await scene.send("Ben", roomId ?? "", "hello there")).toEqual({
      ok: true,
      data: {},
    });
    expect(await scene.messagesSince("Cy", since)).toHaveLength(1);
    expect(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 010 case 2: it lasts through another nickname, a pause and another room, and ends when the asker hears them again", async () => {
    const scene = await start();
    // The three who stay keep the room, so the two who go get one of their own.
    const everyone = ["Ada", "Ben", "Cy", "Dee", "Eve"];
    const roomId = (await scene.roomAt(everyone, ORIGIN)).room?.id ?? "";
    const ben = scene.keyOf("Ben");
    await ask(scene, "Ada", roomId, { memberKey: ben, isSilenced: true });
    expect((await scene.askAnother("Ben", roomId)).ok).toBe(true);
    expect((await scene.report("Ada")).silenced).toEqual([ben]);

    await scene.client("Ada").request("room:pause", {});
    await scene.move({ Ada: FAR_AWAY, Ben: FAR_AWAY });
    await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);
    const later = await scene.report("Ada");
    expect(later.room?.id).not.toBe(roomId);
    expect(scene.namesIn(later)).toEqual(["Ada", "Ben"]);
    expect(later.silenced).toEqual([ben]);

    const since = await scene.mark();
    await ask(scene, "Ada", later.room?.id ?? "", {
      memberKey: ben,
      isSilenced: false,
    });
    expect((await scene.statesSince("Ada", since)).at(-1)?.silenced).toEqual(
      [],
    );
    expect(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 010 case 3: nobody is silenced from another room, or who is not in the room, or by themselves", async () => {
    const scene = await start();
    const roomId = (await scene.roomAt(["Ada", "Ben"], ORIGIN)).room?.id ?? "";
    const other = (await scene.roomAt(["Dee", "Eve"], FAR_AWAY)).room?.id ?? "";
    const refused = async (room: string, memberKey: string) =>
      ask(scene, "Ada", room, { memberKey, isSilenced: true });
    expect(await refused(other, scene.keyOf("Dee"))).toEqual({
      ok: false,
      code: "WRONG_ROOM",
    });
    for (const key of [scene.keyOf("Dee"), scene.keyOf("Ada"), "m999"]) {
      expect(await refused(roomId, key), key).toEqual({
        ok: false,
        code: "NOT_HERE",
      });
    }
    expect((await scene.report("Ada")).silenced).toEqual([]);
    expect(await scene.endOfCaseProblems()).toEqual([]);
  });
});
