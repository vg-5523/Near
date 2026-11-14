/**
 * Spec 002's cases 5 to 7, "Messages", on the real server with scripted
 * clients and a clock the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  FAR_AWAY,
  ORIGIN,
  placesInRow,
  single,
  spot,
  startScene,
  type RoomScene,
} from "../testing/roomScene.ts";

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

/** Ada and Ben in one room at the origin, Eve and Fay in another 300 m north; returns both rooms' ids. */
async function twoRooms(scene: RoomScene) {
  await scene.arrive(placesInRow(["Ada", "Ben"], ORIGIN));
  await scene.arrive(placesInRow(["Eve", "Fay"], spot(300, 0)));
  await scene.tick();
  const ada = single(await scene.statesSince("Ada", null), "room state");
  const eve = single(await scene.statesSince("Eve", null), "room state");
  const roomId = ada.room?.id ?? "";
  const otherRoomId = eve.room?.id ?? "";
  expect(roomId).toMatch(/^[0-9]+-[0-9]+$/u);
  expect(otherRoomId).toMatch(/^[0-9]+-[0-9]+$/u);
  expect(otherRoomId).not.toBe(roomId);
  return { ada, roomId, otherRoomId };
}

describe("spec 002: messages", () => {
  it("spec 002 case 5: a message", async () => {
    const scene = await start();
    const { ada, roomId } = await twoRooms(scene);
    await scene.advance(2 * scene.tickMs);
    const since = await scene.mark();
    const sentAtMs = scene.now();

    const reply = await scene.send("Ada", roomId, "hello");

    expect.soft(reply).toEqual({ ok: true, data: {} });
    const toAda = single(await scene.messagesSince("Ada", since), "message");
    const toBen = single(await scene.messagesSince("Ben", since), "message");
    expect.soft(toAda).toEqual(toBen);
    expect.soft(toAda).toEqual({
      id: toAda.id,
      sentAtMs,
      roomId,
      memberKey: scene.keyIn(ada, "Ada"),
      nickname: scene.nicknameIn(ada, "Ada"),
      text: "hello",
      token: "tokAda",
    });
    expect.soft(toAda.id).toMatch(/^[0-9]+-[0-9]+$/u);
    expect.soft(await scene.messagesSince("Eve", since)).toEqual([]);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 002 case 6: refused", async () => {
    const scene = await start();
    const { roomId, otherRoomId } = await twoRooms(scene);
    await scene.arrive({ Cy: FAR_AWAY });
    await scene.tick();
    const since = await scene.mark();
    const tooLong = "a".repeat(501);
    const refusals: [string, string, string, string][] = [
      ["Cy", roomId, "hi", "NO_ROOM"],
      ["Cy", "made-up", "", "NO_ROOM"],
      ["Cy", otherRoomId, tooLong, "NO_ROOM"],
      ["Ada", otherRoomId, "hi", "WRONG_ROOM"],
      ["Ada", otherRoomId, "", "WRONG_ROOM"],
      ["Ada", otherRoomId, tooLong, "WRONG_ROOM"],
      ["Ada", roomId, "", "EMPTY"],
      ["Ada", roomId, tooLong, "TOO_LONG"],
    ];
    for (const [name, room, text, code] of refusals) {
      expect
        .soft(await scene.send(name, room, text), `${name}, ${code}`)
        .toEqual({ ok: false, code });
    }
    for (const name of ["Ada", "Ben", "Cy", "Eve", "Fay"]) {
      expect.soft(await scene.messagesSince(name, since)).toEqual([]);
    }

    const emoji = String.fromCodePoint(0x1f600).repeat(300);
    expect.soft(emoji.length).toBe(600);
    expect
      .soft(await scene.send("Ada", roomId, emoji))
      .toEqual({ ok: true, data: {} });
    expect
      .soft(await scene.send("Ada", roomId, "a".repeat(500)))
      .toEqual({ ok: true, data: {} });
    for (const name of ["Ada", "Ben"]) {
      expect
        .soft((await scene.messagesSince(name, since)).map((m) => m.text))
        .toEqual([emoji, "a".repeat(500)]);
    }
    for (const name of ["Cy", "Eve", "Fay"]) {
      expect.soft(await scene.messagesSince(name, since)).toEqual([]);
    }
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 002 case 7: never across rooms", async () => {
    const scene = await start();
    const { roomId, otherRoomId } = await twoRooms(scene);
    const since = await scene.mark();

    await scene.send("Ada", roomId, "to ours");
    await scene.send("Eve", otherRoomId, "to theirs");
    // A user who names the other room is refused, so nothing crosses that way either.
    expect
      .soft(await scene.send("Fay", roomId, "across"))
      .toEqual({ ok: false, code: "WRONG_ROOM" });

    for (const name of ["Ada", "Ben"]) {
      expect
        .soft((await scene.messagesSince(name, since)).map((m) => m.text))
        .toEqual(["to ours"]);
    }
    for (const name of ["Eve", "Fay"]) {
      expect
        .soft((await scene.messagesSince(name, since)).map((m) => m.text))
        .toEqual(["to theirs"]);
    }
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });
});
