/**
 * Spec 002's cases 5 to 7, "Messages", on the real server with scripted
 * clients and a clock the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  FAR_AWAY,
  ORIGIN,
  RoomScene,
  keyIn,
  placesInRow,
  single,
  spot,
} from "../testing/roomScene.ts";

let scenes: RoomScene[] = [];

async function start(): Promise<RoomScene> {
  const scene = await RoomScene.start();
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
  expect(roomId).not.toBe("");
  expect(otherRoomId).not.toBe(roomId);
  return { ada, roomId, otherRoomId };
}

describe("spec 002: messages", () => {
  it("spec 002 case 5: a message", async () => {
    const scene = await start();
    const { ada, roomId } = await twoRooms(scene);
    await scene.advance(10_000);
    const since = await scene.mark();
    const sentAtMs = scene.now();

    const reply = await scene.client("Ada").request("message:send", {
      roomId,
      text: "hello",
      token: "tokAda1",
    });

    expect(reply).toEqual({ ok: true, data: {} });
    const toAda = single(await scene.messagesSince("Ada", since), "message");
    const toBen = single(await scene.messagesSince("Ben", since), "message");
    expect(toAda).toEqual(toBen);
    expect(toAda).toEqual({
      id: toAda.id,
      sentAtMs,
      roomId,
      memberKey: keyIn(ada, "Ada"),
      nickname: "Ada",
      text: "hello",
      token: "tokAda1",
    });
    expect(toAda.id).toMatch(/^[0-9]+-[0-9]+$/u);
    expect(await scene.messagesSince("Eve", since)).toEqual([]);
    expect(await scene.privacyProblems()).toEqual([]);
  });

  it("spec 002 case 6: refused", async () => {
    const scene = await start();
    const { roomId, otherRoomId } = await twoRooms(scene);
    await scene.arrive({ Cy: FAR_AWAY });
    await scene.tick();
    const since = await scene.mark();
    const send = (name: string, room: string, text: string) =>
      scene
        .client(name)
        .request("message:send", { roomId: room, text, token: "tok6" });

    expect(await send("Cy", roomId, "hi")).toEqual({
      ok: false,
      code: "NO_ROOM",
    });
    expect(await send("Cy", "made-up", "")).toEqual({
      ok: false,
      code: "NO_ROOM",
    });
    expect(await send("Ada", otherRoomId, "hi")).toEqual({
      ok: false,
      code: "WRONG_ROOM",
    });
    expect(await send("Ada", otherRoomId, "")).toEqual({
      ok: false,
      code: "WRONG_ROOM",
    });
    expect(await send("Ada", roomId, "")).toEqual({
      ok: false,
      code: "EMPTY",
    });
    expect(await send("Ada", roomId, "a".repeat(501))).toEqual({
      ok: false,
      code: "TOO_LONG",
    });
    for (const name of ["Ada", "Ben", "Cy", "Eve", "Fay"]) {
      expect(await scene.messagesSince(name, since)).toEqual([]);
    }

    const emoji = String.fromCodePoint(0x1f600).repeat(300);
    expect(emoji.length).toBe(600);
    expect(await send("Ada", roomId, emoji)).toEqual({ ok: true, data: {} });
    expect(await send("Ada", roomId, "a".repeat(500))).toEqual({
      ok: true,
      data: {},
    });
    for (const name of ["Ada", "Ben"]) {
      expect(
        (await scene.messagesSince(name, since)).map((m) => m.text),
      ).toEqual([emoji, "a".repeat(500)]);
    }
    for (const name of ["Cy", "Eve", "Fay"]) {
      expect(await scene.messagesSince(name, since)).toEqual([]);
    }
    expect(await scene.privacyProblems()).toEqual([]);
  });

  it("spec 002 case 7: never across rooms", async () => {
    const scene = await start();
    const { roomId, otherRoomId } = await twoRooms(scene);
    const since = await scene.mark();

    await scene
      .client("Ada")
      .request("message:send", { roomId, text: "to ours", token: "tokA" });
    await scene.client("Eve").request("message:send", {
      roomId: otherRoomId,
      text: "to theirs",
      token: "tokE",
    });
    // A user who names the other room is refused, so nothing crosses that way either.
    await scene.client("Fay").request("message:send", {
      roomId,
      text: "across",
      token: "tokF",
    });

    for (const name of ["Ada", "Ben"]) {
      expect(
        (await scene.messagesSince(name, since)).map((m) => m.text),
      ).toEqual(["to ours"]);
    }
    for (const name of ["Eve", "Fay"]) {
      expect(
        (await scene.messagesSince(name, since)).map((m) => m.text),
      ).toEqual(["to theirs"]);
    }
    expect(await scene.privacyProblems()).toEqual([]);
  });
});
