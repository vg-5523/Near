/**
 * The order one connection receives a change of room and the refusal of a
 * message sent just before it, on the real server with scripted clients and a
 * clock the test drives.
 *
 * The message is sent before the calculation that moves its sender runs, so
 * the sender cannot have seen the move; the server handles it after. The app's
 * message log relies on this order: the room state arrives first, then the
 * refusal for a line written in the room just left.
 */

import { afterEach, describe, expect, it } from "vitest";
import { roomStateEvent } from "@proximity/shared/protocol";
import {
  FAR_AWAY,
  ORIGIN,
  placesInRow,
  spot,
  startScene,
  type Mark,
  type RoomScene,
} from "../testing/roomScene.ts";

const CASE_MS = 30_000;

let scenes: RoomScene[] = [];

async function start(): Promise<RoomScene> {
  const scene = await startScene();
  scenes.push(scene);
  return scene;
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

/** What `name`'s connection received since `since`, as event and reply names in order, without the replies to reports and the scene's own settling. */
function receivedSince(
  scene: RoomScene,
  name: string,
  since: Mark,
): readonly string[] {
  const client = scene.client(name);
  return client
    .transcript()
    .slice(since.get(client) ?? 0)
    .map((entry) => `${entry.kind}:${entry.name}`)
    .filter(
      (entry) =>
        entry !== "reply:position:report" && entry !== "reply:harness:settle",
    );
}

describe("a message sent as its sender is moved", () => {
  it(
    "is refused WRONG_ROOM after the room state that moved them",
    async () => {
      const names = ["Ada", "Ben", "Cy", "Dee", "Eve"];
      const scene = await start();
      const formed = await scene.roomAt(names, ORIGIN);
      const oldRoomId = formed.room?.id ?? "";
      await scene.move(placesInRow(["Dee", "Eve"], spot(300, 0)));
      await scene.advance(scene.rooms.roomHoldMs);
      const since = await scene.mark();

      const reply = scene.send("Dee", oldRoomId, "just in time");
      await scene.tick();

      expect.soft(await reply).toEqual({ ok: false, code: "WRONG_ROOM" });
      const [state] = await scene.statesSince("Dee", since);
      expect.soft(state?.room?.id).not.toBe(oldRoomId);
      expect.soft(state?.room).not.toBeNull();
      expect
        .soft(receivedSince(scene, "Dee", since))
        .toEqual([`event:${roomStateEvent.name}`, "reply:message:send"]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "is refused NO_ROOM after the room state that left them with none",
    async () => {
      const scene = await start();
      const formed = await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN);
      const oldRoomId = formed.room?.id ?? "";
      await scene.move({ Cy: FAR_AWAY });
      await scene.advance(scene.rooms.roomHoldMs);
      const since = await scene.mark();

      const reply = scene.send("Cy", oldRoomId, "just in time");
      await scene.tick();

      expect.soft(await reply).toEqual({ ok: false, code: "NO_ROOM" });
      const [state] = await scene.statesSince("Cy", since);
      expect.soft(state?.room).toBeNull();
      expect
        .soft(receivedSince(scene, "Cy", since))
        .toEqual([`event:${roomStateEvent.name}`, "reply:message:send"]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
