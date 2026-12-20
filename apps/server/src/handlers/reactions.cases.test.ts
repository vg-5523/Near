/**
 * Spec 015's cases that the server holds (`docs/specs/015-reactions.md`),
 * named `spec 015 case <n>`, on the real server with scripted clients and a
 * clock the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import { reactionChanged } from "@proximity/shared/protocol";
import { STARTING_VOICE_CONFIG } from "../config.ts";
import { isOneEmoji } from "../reactions/emoji.ts";
import {
  REACTION_SETTINGS,
  ReactionStore,
} from "../reactions/reactionStore.ts";
import {
  ORIGIN,
  placesInRow,
  spot,
  startScene,
  type RoomScene,
} from "../testing/roomScene.ts";
import { sendMemo } from "../testing/voiceCases.ts";

const CASE_MS = 60_000;
const LIKE = "👍";
const LAUGH = "😂";

let scenes: RoomScene[] = [];

async function start(): Promise<RoomScene> {
  const scene = await startScene({
    config: { voice: STARTING_VOICE_CONFIG },
  });
  scenes.push(scene);
  return scene;
}

/** Sends `text` as `name` and returns the message's id. */
async function said(
  scene: RoomScene,
  name: string,
  roomId: string,
  text: string,
): Promise<string> {
  const since = await scene.mark();
  expect((await scene.send(name, roomId, text)).ok).toBe(true);
  return (await scene.messagesSince(name, since))[0]?.id ?? "";
}

function react(
  scene: RoomScene,
  name: string,
  roomId: string,
  messageId: string,
  emoji: string | null,
) {
  return scene
    .client(name)
    .request("reaction:set", { roomId, messageId, emoji });
}

async function asked(scene: RoomScene, name: string, roomId: string) {
  const reply = await scene.client(name).request("reaction:state", { roomId });
  return reply.ok ? reply.data.messages : reply.code;
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

describe("spec 015: what one emoji is", () => {
  it.each([
    ["👍", true],
    ["❤️", true],
    ["👨‍👩‍👧‍👦", true],
    ["🏴‍☠️", true],
    ["🇫🇷", true],
    ["1️⃣", true],
    ["👍🏽", true],
    ["", false],
    ["1", false],
    ["a", false],
    ["👍👍", false],
    ["👍 ", false],
    ["\u200d", false],
    ["©", false],
  ])("spec 015 case 1: %j is %j", (text, isEmoji) => {
    expect(isOneEmoji(text)).toBe(isEmoji);
  });
});

describe("spec 015: what is kept", () => {
  const audience = [{ memberKey: "a" }, { memberKey: "b" }];
  const by = (memberKey: string, messageId: string, emoji: string | null) => ({
    roomId: "r",
    messageId,
    memberKey,
    emoji,
  });

  it("spec 015 case 8: a room keeps its newest messages, and a merge puts the ended room's ahead", () => {
    const store = new ReactionStore({ ...REACTION_SETTINGS, keptMessages: 2 });
    store.delivered("r", "1", audience);
    store.delivered("r", "2", audience);
    store.delivered("r", "3", audience);
    expect(store.has("r", "1", "a")).toBe(false);
    expect(store.has("r", "3", "a")).toBe(true);
    store.delivered("old", "0", audience);
    store.roomEnded("r", "old");
    expect(store.has("old", "2", "a")).toBe(false);
    expect(store.has("old", "3", "a")).toBe(true);
    expect(store.has("old", "0", "a")).toBe(true);
    expect(store.has("r", "3", "a")).toBe(false);
  });

  it("spec 015 case 9: too many changes wait for the window, and one that changes nothing is not counted", () => {
    const store = new ReactionStore({ ...REACTION_SETTINGS, changeLimit: 2 });
    store.delivered("r", "1", audience);
    store.set(by("a", "1", LIKE), 0);
    expect(store.set(by("a", "1", LIKE), 1)).toBe(null);
    expect(store.isTooFast("a", 1)).toBe(false);
    store.set(by("a", "1", null), 2);
    expect(store.isTooFast("a", 2)).toBe(true);
    expect(store.isTooFast("b", 2)).toBe(false);
    expect(store.isTooFast("a", REACTION_SETTINGS.windowMs)).toBe(false);
  });
});

describe("spec 015: reacting", () => {
  it(
    "spec 015 case 2: everyone there is told the whole of a message's reactions, one of each member's, by what each reacted with first",
    async () => {
      const scene = await start();
      const roomId = (await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN)).room
        ?.id;
      const id = await said(scene, "Ada", roomId ?? "", "the band is on");
      const since = await scene.mark();
      const steps: [string, string | null][] = [
        ["Ben", LIKE],
        ["Cy", LAUGH],
        ["Ada", LIKE],
        ["Ben", LAUGH],
        ["Cy", null],
      ];
      for (const [name, emoji] of steps) {
        expect(await react(scene, name, roomId ?? "", id, emoji)).toEqual({
          ok: true,
          data: {},
        });
      }
      const [ada, ben, cy] = ["Ada", "Ben", "Cy"].map((name) =>
        scene.keyOf(name),
      );
      for (const name of ["Ada", "Ben", "Cy"]) {
        const told = await scene.eventsOf(name, reactionChanged, since);
        expect(
          told.map(({ reactions }) => reactions),
          name,
        ).toEqual([
          [{ emoji: LIKE, memberKeys: [ben] }],
          [
            { emoji: LIKE, memberKeys: [ben] },
            { emoji: LAUGH, memberKeys: [cy] },
          ],
          [
            { emoji: LIKE, memberKeys: [ben, ada] },
            { emoji: LAUGH, memberKeys: [cy] },
          ],
          [
            { emoji: LAUGH, memberKeys: [cy, ben] },
            { emoji: LIKE, memberKeys: [ada] },
          ],
          [
            { emoji: LIKE, memberKeys: [ada] },
            { emoji: LAUGH, memberKeys: [ben] },
          ],
        ]);
        expect(told.every((each) => each.messageId === id)).toBe(true);
      }
      expect(await asked(scene, "Cy", roomId ?? "")).toEqual([
        {
          messageId: id,
          reactions: [
            { emoji: LIKE, memberKeys: [ada] },
            { emoji: LAUGH, memberKeys: [ben] },
          ],
        },
      ]);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 015 case 3: who came later is told of no reaction on a message from before them, and cannot react to it",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ada", "Ben"], ORIGIN)).room?.id ?? "";
      const id = await said(scene, "Ada", roomId, "before Cy");
      await scene.arrive({ Cy: ORIGIN });
      await scene.advance(2 * scene.tickMs);
      expect((await scene.report("Cy")).room?.id).toBe(roomId);
      expect((await react(scene, "Ben", roomId, id, LIKE)).ok).toBe(true);
      expect(await scene.eventsOf("Cy", reactionChanged, null)).toEqual([]);
      expect(await asked(scene, "Cy", roomId)).toEqual([]);
      expect(await react(scene, "Cy", roomId, id, LIKE)).toEqual({
        ok: false,
        code: "NO_SUCH_MESSAGE",
      });
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 015 case 4: a voice memo takes reactions as a message does",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ada", "Ben"], ORIGIN)).room?.id ?? "";
      const memoId = await sendMemo(scene, "Ada", roomId);
      expect((await react(scene, "Ben", roomId, memoId, LIKE)).ok).toBe(true);
      expect(await asked(scene, "Ada", roomId)).toEqual([
        {
          messageId: memoId,
          reactions: [{ emoji: LIKE, memberKeys: [scene.keyOf("Ben")] }],
        },
      ]);
    },
    CASE_MS,
  );

  it(
    "spec 015 case 5: anything but one emoji, a message there is none of, another room and too many changes are each refused",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ada", "Ben"], ORIGIN)).room?.id ?? "";
      const id = await said(scene, "Ada", roomId, "hello");
      const codes = [
        await react(scene, "Ben", roomId, id, "spam"),
        await react(scene, "Ben", roomId, "1-99", LIKE),
        await react(scene, "Ben", "1-99", id, LIKE),
      ].map((reply) => (reply.ok ? "ok" : reply.code));
      expect(codes).toEqual(["NOT_EMOJI", "NO_SUCH_MESSAGE", "WRONG_ROOM"]);
      for (let n = 0; n < REACTION_SETTINGS.changeLimit; n += 1) {
        const emoji = n % 2 === 0 ? LIKE : LAUGH;
        expect((await react(scene, "Ben", roomId, id, emoji)).ok).toBe(true);
      }
      expect(await react(scene, "Ben", roomId, id, null)).toEqual({
        ok: false,
        code: "TOO_FAST",
      });
    },
    CASE_MS,
  );

  it(
    "spec 015 case 6: after a merge the messages of the room that ended take reactions in the one that goes on, from those who were there for them",
    async () => {
      const scene = await start();
      const old = ["Ada", "Ben", "Cy"];
      const oldId = (await scene.roomAt(old, ORIGIN)).room?.id ?? "";
      const pair = ["Dee", "Eve"];
      const pairId = (await scene.roomAt(pair, spot(5_000, 0))).room?.id ?? "";
      const id = await said(scene, "Dee", pairId, "shall we join them");
      await react(scene, "Eve", pairId, id, LIKE);
      await scene.move(placesInRow(pair, spot(30, 90)));
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      expect((await scene.report("Dee")).room?.id).toBe(oldId);
      const since = await scene.mark();
      expect((await react(scene, "Dee", oldId, id, LAUGH)).ok).toBe(true);
      expect(await scene.eventsOf("Eve", reactionChanged, since)).toEqual([
        {
          roomId: oldId,
          messageId: id,
          reactions: [
            { emoji: LIKE, memberKeys: [scene.keyOf("Eve")] },
            { emoji: LAUGH, memberKeys: [scene.keyOf("Dee")] },
          ],
        },
      ]);
      expect(await scene.eventsOf("Ada", reactionChanged, since)).toEqual([]);
      expect(await react(scene, "Ada", oldId, id, LIKE)).toEqual({
        ok: false,
        code: "NO_SUCH_MESSAGE",
      });
    },
    CASE_MS,
  );
});
