/**
 * Spec 017's cases that the server holds (`docs/specs/017-room-pulse.md`),
 * named `spec 017 case <n>`, on the real server with scripted clients and a
 * clock the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import { MAX_PULSE_MESSAGES, pulseChanged } from "@proximity/shared/protocol";
import { STARTING_VOICE_CONFIG } from "../config.ts";
import { PULSE_WINDOW_MS, PulseStore } from "../hello/pulseStore.ts";
import { ORIGIN, startScene, type RoomScene } from "../testing/roomScene.ts";
import { sendMemo } from "../testing/voiceCases.ts";

const CASE_MS = 60_000;

let scenes: RoomScene[] = [];

async function start(): Promise<RoomScene> {
  const scene = await startScene({ config: { voice: STARTING_VOICE_CONFIG } });
  scenes.push(scene);
  return scene;
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

const everyone = () => true;

describe("spec 017: counting", () => {
  it("spec 017 case 1: a message counts for ten minutes, and a room counts no more than it may say", () => {
    const store = new PulseStore();
    store.beat("r", "a", 0);
    store.beat("r", "b", 60_000);
    expect(store.count("r", PULSE_WINDOW_MS - 1, everyone)).toBe(2);
    expect(store.count("r", PULSE_WINDOW_MS, everyone)).toBe(1);
    expect(store.count("r", 60_000, (key) => key !== "a")).toBe(1);
    expect(store.count("elsewhere", 0, everyone)).toBe(0);
    for (let n = 0; n <= MAX_PULSE_MESSAGES; n += 1) {
      store.beat("r", "a", 70_000);
    }
    expect(store.count("r", 70_000, everyone)).toBe(MAX_PULSE_MESSAGES);
  });

  it("spec 017 case 2: a merge joins the two counts, and a room that ends with nobody is forgotten", () => {
    const store = new PulseStore();
    store.beat("a", "x", 0);
    store.beat("b", "y", 10);
    store.roomEnded("b", "a", 20);
    expect(store.count("a", 20, everyone)).toBe(2);
    expect(store.count("b", 20, everyone)).toBe(0);
    store.roomEnded("a", null, 20);
    expect(store.count("a", 20, everyone)).toBe(0);
  });
});

describe("spec 017: telling it", () => {
  it(
    "spec 017 case 3: whoever comes in is told how many messages were sent lately, written and spoken, and none of them",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ada", "Ben"], ORIGIN)).room?.id ?? "";
      expect(await scene.eventsOf("Ada", pulseChanged, null)).toEqual([
        { roomId, messages: 0, windowMs: PULSE_WINDOW_MS },
      ]);
      await scene.send("Ada", roomId, "one");
      await scene.send("Ben", roomId, "two");
      await sendMemo(scene, "Ada", roomId);
      await scene.arrive({ Cy: ORIGIN });
      await scene.advance(2 * scene.tickMs);
      expect(await scene.eventsOf("Cy", pulseChanged, null)).toEqual([
        { roomId, messages: 3, windowMs: PULSE_WINDOW_MS },
      ]);
      expect(await scene.messagesSince("Cy", null)).toEqual([]);
      expect(await scene.eventsOf("Ada", pulseChanged, null)).toHaveLength(1);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 017 case 4: the messages of somebody the reader silenced are left out of the reader's count",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ada", "Ben"], ORIGIN)).room?.id ?? "";
      await scene.client("Ada").request("member:silence", {
        roomId,
        memberKey: scene.keyOf("Ben"),
        isSilenced: true,
      });
      await scene.send("Ada", roomId, "one");
      await scene.send("Ben", roomId, "two");
      const countFor = async (name: string) => {
        const reply = await scene
          .client(name)
          .request("pulse:state", { roomId });
        return reply.ok ? reply.data.messages : reply.code;
      };
      expect(await countFor("Ada")).toBe(1);
      expect(await countFor("Ben")).toBe(2);
      const elsewhere = await scene
        .client("Ada")
        .request("pulse:state", { roomId: "1-99" });
      expect(elsewhere).toEqual({ ok: false, code: "WRONG_ROOM" });
    },
    CASE_MS,
  );
});
