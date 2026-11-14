/**
 * The order one connection receives a change of room and the refusal of a
 * message written in the room left, on the real server with scripted clients
 * and a clock the test drives.
 *
 * Connected, the message is sent before the calculation that moves its sender
 * runs, so the sender cannot have seen the move; the server handles it after,
 * and the room state arrives before the refusal. After a reconnection the
 * order is the other way: socket.io-client sends what was written while
 * disconnected before it reports the connection, and the server pushes no room
 * state at connect, so the refusal arrives before the reply to the report that
 * tells the app its room. The app's message log is built for both
 * (`apps/mobile/src/lib/messageLog.ts`).
 */

import { afterEach, describe, expect, it } from "vitest";
import { io } from "socket.io-client";
import {
  connectionWelcome,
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

/** What `name`'s connection received since `since`, as event and reply names in order, without the replies to reports and the scene's own settling. */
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

      // A raw socket, as the app's: what is emitted while disconnected is
      // buffered, and the report goes from the "connect" listener.
      const socket = io(scene.server.url, {
        auth: { userId: scene.userIdOf("Ada") },
        transports: ["websocket"],
        reconnection: false,
        forceNew: true,
        autoConnect: false,
      });
      const received: string[] = [];
      const replies = new Map<string, unknown>();
      socket.onAny((name: string) => {
        received.push(`event:${name}`);
      });
      const ackFor =
        (name: string, resolve: () => void) =>
        (reply: unknown): void => {
          received.push(`reply:${name}`);
          replies.set(name, reply);
          resolve();
        };
      const refused = new Promise<void>((resolve) => {
        socket.emit(
          messageSend.name,
          { roomId: oldRoomId, text: "written offline", token: "tokAda" },
          ackFor(messageSend.name, resolve),
        );
      });
      const reported = new Promise<void>((resolve) => {
        socket.on("connect", () => {
          socket.emit(
            positionReport.name,
            { position: ORIGIN },
            ackFor(positionReport.name, resolve),
          );
        });
      });
      socket.connect();
      await Promise.all([refused, reported]);
      socket.disconnect();

      expect
        .soft(received)
        .toEqual([
          `event:${connectionWelcome.name}`,
          `reply:${messageSend.name}`,
          `reply:${positionReport.name}`,
        ]);
      expect
        .soft(replies.get(messageSend.name))
        .toEqual({ ok: false, code: "NO_ROOM" });
      expect.soft(replies.get(positionReport.name)).toMatchObject({
        ok: true,
        data: { reason: "reply", room: null },
      });
    },
    LONG_CASE_MS,
  );
});
