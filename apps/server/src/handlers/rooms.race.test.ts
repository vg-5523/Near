/**
 * The order one connection receives a change of room and the refusal of a
 * message written in the room left, on the real server with scripted clients
 * and a clock the test drives.
 *
 * Connected, the message is sent before the calculation that moves its sender
 * runs, so the sender cannot have seen the move; the server handles it after,
 * and the room state arrives before the refusal. After a reconnection the
 * order can be the other way. The reconnection case holds that a message
 * queued before the connection opens goes as it opens, is refused `NO_ROOM`,
 * and that no room state is pushed at connect, so the refusal comes before the
 * reply to a report sent once the opening has resolved. That socket.io-client
 * sends a queued message before it reports the connection, so before a report
 * an app sends from its "connect" listener, rests on reading socket.io-client
 * 4.8.4 (`emitBuffered` before `connect` in `onconnect`). A report written
 * offline too is held in the same buffer, and is answered first if it was
 * written first. The app's message log is built for both
 * (`apps/mobile/src/lib/messageLog.ts`).
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  connectionWelcome,
  messageDelivered,
  messageSend,
  positionReport,
  roomStateEvent,
} from "@proximity/shared/protocol";
import { harnessSettle } from "../testing/harnessFeature.ts";
import {
  FAR_AWAY,
  ORIGIN,
  placesInRow,
  single,
  spot,
  startScene,
  type Mark,
  type RoomScene,
} from "../testing/roomScene.ts";

const CASE_MS = 30_000;
const LONG_CASE_MS = 60_000;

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

/** The wire names these cases are about: the rooms feature's own and the connection's, so that another feature's events at the same moment do not count. */
const ROOMS_MESSAGES: ReadonlySet<string> = new Set([
  roomStateEvent.name,
  messageDelivered.name,
  messageSend.name,
  positionReport.name,
  connectionWelcome.name,
  harnessSettle.name,
]);

/** What `name`'s connection received since `since`, as event and reply names in order, of `ROOMS_MESSAGES` only, without the replies to reports and the scene's own settling. */
function receivedSince(
  scene: RoomScene,
  name: string,
  since: Mark,
): readonly string[] {
  const client = scene.client(name);
  const left = new Set([
    `reply:${positionReport.name}`,
    `reply:${harnessSettle.name}`,
  ]);
  return client
    .transcript()
    .slice(since.get(client) ?? 0)
    .filter((entry) => ROOMS_MESSAGES.has(entry.name))
    .map((entry) => `${entry.kind}:${entry.name}`)
    .filter((entry) => !left.has(entry));
}

describe("a message written as its sender is moved", () => {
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
      const state = single(await scene.statesSince("Dee", since), "state");
      expect.soft(state.reason).toBe("entered");
      expect.soft(state.room?.id).not.toBe(oldRoomId);
      expect
        .soft(receivedSince(scene, "Dee", since))
        .toEqual([`event:${roomStateEvent.name}`, `reply:${messageSend.name}`]);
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
      const state = single(await scene.statesSince("Cy", since), "state");
      expect.soft(state.reason).toBe("left");
      expect.soft(state.room).toBeNull();
      expect
        .soft(receivedSince(scene, "Cy", since))
        .toEqual([`event:${roomStateEvent.name}`, `reply:${messageSend.name}`]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "after a reconnection, is refused before the report's reply tells the room, with no room state pushed",
    async () => {
      const scene = await start();
      const formed = await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN);
      const oldRoomId = formed.room?.id ?? "";
      const adaKey = scene.keyIn(formed, "Ada");
      await scene.close("Ada");
      const since = await scene.mark();
      const hasLeft = async () =>
        (await scene.statesSince("Ben", since)).some((state) =>
          state.left.includes(adaKey),
        );
      // Ada leaves the room once she is no longer eligible.
      const maxTicks = Math.ceil(scene.rooms.activeWindowMs / scene.tickMs) + 2;
      for (let i = 0; i < maxTicks && !(await hasLeft()); i++) {
        await scene.tick();
      }
      expect(await hasLeft()).toBe(true);

      // The message is written while reconnecting; the report goes once the
      // connection is reported, as the scene's report after `openSending`.
      const { reply } = await scene.openSending(
        "Ada",
        oldRoomId,
        "written offline",
      );
      const answer = await scene.report("Ada", ORIGIN);

      expect.soft(await reply).toEqual({ ok: false, code: "NO_ROOM" });
      expect.soft(answer.reason).toBe("reply");
      expect.soft(answer.room).toBeNull();
      expect
        .soft(
          scene
            .client("Ada")
            .transcript()
            .map((entry) => `${entry.kind}:${entry.name}`),
        )
        .toEqual([
          `event:${connectionWelcome.name}`,
          `reply:${messageSend.name}`,
          `reply:${positionReport.name}`,
        ]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );
});
