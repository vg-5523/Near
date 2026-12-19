/**
 * Spec 009's cases that the server holds (`docs/specs/009-voice-memos.md`),
 * named `spec 009 case <n>`, on the real server with scripted clients and a
 * clock the test drives. The cases about recording and playing are the app's
 * (`apps/mobile/src/lib/voiceRecorder.test.ts`, `voicePlayer.test.ts`).
 */

import { afterEach, describe, expect, it } from "vitest";
import { voiceChangedEvent } from "@proximity/shared/protocol";
import type { VoiceConfig } from "../config.ts";
import {
  FAR_AWAY,
  ORIGIN,
  placesInRow,
  spot,
  startScene,
  type RoomScene,
} from "../testing/roomScene.ts";
import {
  CASE_BARS,
  CASE_VOICE,
  fetchAudio,
  madeUpAudio,
  memosOf,
  sendMemo,
  upload,
} from "../testing/voiceCases.ts";

const CASE_MS = 60_000;
const NEARBY = spot(300, 0);

let scenes: RoomScene[] = [];

async function start(
  voice: VoiceConfig | null = CASE_VOICE,
): Promise<RoomScene> {
  const scene = await startScene({ config: voice === null ? {} : { voice } });
  scenes.push(scene);
  return scene;
}

async function roomOf(
  scene: RoomScene,
  names: readonly string[],
  at = ORIGIN,
): Promise<string> {
  return (await scene.roomAt(names, at)).room?.id ?? "";
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

describe("spec 009: voice memos", () => {
  it(
    "spec 009 case 2: a memo is told once to every member connected, its sender included, and each can fetch it as it was sent",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ana", "Ben", "Cara"]);
      const audio = madeUpAudio(100_001);
      const memoId = await sendMemo(scene, "Ana", roomId, audio);
      for (const name of ["Ana", "Ben", "Cara"]) {
        expect.soft(await memosOf(scene, name), name).toEqual([
          {
            memoId,
            roomId,
            memberKey: scene.keyOf("Ana"),
            nickname: scene.nicknameIn(await scene.report(name), "Ana"),
            sentAtMs: scene.now(),
            durationMs: 12_000,
            bars: CASE_BARS,
            sizeBytes: 100_001,
            expiresAtMs: scene.now() + CASE_VOICE.playableMs,
          },
        ]);
        expect
          .soft((await fetchAudio(scene, name, memoId, 100_001)) === audio)
          .toBe(true);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 009 case 3: a fifth memo within 5 minutes is refused, in another room too, and allowed once the first is 5 minutes old",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ana", "Ben", "Cara"]);
      const firstAtMs = scene.now();
      for (let i = 0; i < CASE_VOICE.sendLimit; i += 1) {
        await sendMemo(scene, "Ana", roomId);
      }
      const states = await scene.eventsOf("Ana", voiceChangedEvent, null);
      expect
        .soft(states.map((state) => state.nextAtMs))
        .toEqual([null, null, null, null, firstAtMs + CASE_VOICE.sendWindowMs]);
      expect
        .soft(await upload(scene, "Ana", roomId, madeUpAudio(10)))
        .toEqual({ ok: false, code: "TOO_MANY" });
      expect
        .soft((await upload(scene, "Ben", roomId, madeUpAudio(10))).ok)
        .toBe(true);

      const other = await roomOf(scene, ["Dev", "Eve"], FAR_AWAY);
      await scene.move({ Ana: FAR_AWAY });
      await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);
      expect.soft((await scene.report("Ana")).room?.id).toBe(other);
      expect
        .soft(await upload(scene, "Ana", other, madeUpAudio(10)))
        .toEqual({ ok: false, code: "TOO_MANY" });

      await scene.advance(
        firstAtMs + CASE_VOICE.sendWindowMs + scene.tickMs - scene.now(),
      );
      expect
        .soft((await upload(scene, "Ana", other, madeUpAudio(10))).ok)
        .toBe(true);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "sends one upload once, however often it is asked to, at the limit",
    async () => {
      const scene = await start({ ...CASE_VOICE, sendLimit: 1 });
      const roomId = await roomOf(scene, ["Ana", "Ben"]);
      const first = await upload(scene, "Ana", roomId, madeUpAudio(10));
      const client = scene.client("Ana");
      const uploadId = first.ok ? first.data.uploadId : "";
      expect
        .soft((await client.request("voice:send", { uploadId })).ok)
        .toBe(true);
      expect
        .soft(await client.request("voice:send", { uploadId }))
        .toEqual({ ok: false, code: "NO_UPLOAD" });
      expect.soft(await memosOf(scene, "Ben")).toHaveLength(1);
    },
    CASE_MS,
  );

  it(
    "spec 009 case 5: two memos sent at the same time are two messages",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ana", "Ben", "Cara"]);
      const sent = await Promise.all([
        sendMemo(scene, "Ana", roomId, madeUpAudio(20_000, 1)),
        sendMemo(scene, "Ben", roomId, madeUpAudio(20_000, 2)),
      ]);
      const told = (await memosOf(scene, "Cara")).map((memo) => memo.memoId);
      expect.soft(told.toSorted()).toEqual(sent.toSorted());
      expect
        .soft(
          (await fetchAudio(scene, "Cara", sent[1])) === madeUpAudio(20_000, 2),
        )
        .toBe(true);
    },
    CASE_MS,
  );

  it(
    "spec 009 case 7: a member whose app was closed, and one who arrives later, are told of no earlier memo, and an arrival cannot fetch it",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ana", "Ben", "Dev"]);
      await scene.close("Dev");
      const memoId = await sendMemo(scene, "Ana", roomId);
      await scene.open("Dev");
      expect.soft((await scene.report("Dev")).room?.id).toBe(roomId);
      expect.soft(await memosOf(scene, "Dev")).toEqual([]);

      await scene.arrive({ Eve: ORIGIN });
      await scene.advance(2 * scene.tickMs);
      expect.soft((await scene.report("Eve")).room?.id).toBe(roomId);
      expect.soft(await memosOf(scene, "Eve")).toEqual([]);
      expect.soft(await fetchAudio(scene, "Eve", memoId)).toBe("GONE");
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 009 case 9: a member who left and came back cannot play the memo, and those who stayed can",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ana", "Ben", "Cara"]);
      const memoId = await sendMemo(scene, "Ben", roomId);
      await scene.move({ Ana: FAR_AWAY });
      await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);
      expect.soft((await scene.report("Ana")).room).toBe(null);
      expect.soft(await fetchAudio(scene, "Ana", memoId)).toBe("GONE");
      await scene.move({ Ana: ORIGIN });
      await scene.advance(2 * scene.tickMs);
      expect.soft((await scene.report("Ana")).room?.id).toBe(roomId);
      expect.soft(await fetchAudio(scene, "Ana", memoId)).toBe("GONE");
      expect.soft(await fetchAudio(scene, "Cara", memoId)).not.toBe("GONE");
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 009 case 10: a memo uploaded for a room its sender has left is sent to neither room",
    async () => {
      const scene = await start({
        ...CASE_VOICE,
        uploadMs: 60 * 60_000,
      });
      const roomId = await roomOf(scene, ["Ana", "Ben", "Cara"]);
      const other = await roomOf(scene, ["Dev", "Eve"], FAR_AWAY);
      const opened = await upload(scene, "Ana", roomId, madeUpAudio(10));
      await scene.move({ Ana: FAR_AWAY });
      await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);
      expect.soft((await scene.report("Ana")).room?.id).toBe(other);
      expect
        .soft(
          await scene.client("Ana").request("voice:send", {
            uploadId: opened.ok ? opened.data.uploadId : "",
          }),
        )
        .toEqual({ ok: false, code: "WRONG_ROOM" });
      for (const name of ["Ben", "Dev"]) {
        expect.soft(await memosOf(scene, name), name).toEqual([]);
      }
    },
    CASE_MS,
  );

  it(
    "spec 009 case 12: a memo can be fetched until 15 minutes after it was sent, and not from then on",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ana", "Ben"]);
      const memoId = await sendMemo(scene, "Ana", roomId);
      const expiresAtMs = scene.now() + CASE_VOICE.playableMs;
      await scene.advance(CASE_VOICE.playableMs - 2 * scene.tickMs);
      expect.soft(await fetchAudio(scene, "Ben", memoId)).not.toBe("GONE");
      await scene.advance(expiresAtMs - scene.now() + scene.tickMs);
      expect.soft((await scene.report("Ben")).room?.id).toBe(roomId);
      expect.soft(await fetchAudio(scene, "Ben", memoId)).toBe("GONE");
    },
    CASE_MS,
  );

  it(
    "spec 009 case 13: the memos of a room that merges into an older one can be fetched by nobody",
    async () => {
      const scene = await start();
      const older = await roomOf(scene, ["O1", "O2", "O3"], NEARBY);
      const roomId = await roomOf(scene, ["Ana", "Ben"]);
      const memoId = await sendMemo(scene, "Ana", roomId);
      const kept = await sendMemo(scene, "O1", older);
      await scene.move(placesInRow(["Ana", "Ben"], NEARBY));
      await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);
      expect.soft((await scene.report("Ben")).room?.id).toBe(older);
      expect.soft(await fetchAudio(scene, "Ben", memoId)).toBe("GONE");
      expect.soft(await fetchAudio(scene, "Ben", kept)).toBe("GONE");
      expect.soft(await fetchAudio(scene, "O2", kept)).not.toBe("GONE");
    },
    CASE_MS,
  );

  it(
    "spec 009 case 14: a member with no room can send nothing",
    async () => {
      const scene = await start();
      const roomId = await roomOf(scene, ["Ana", "Ben"]);
      await scene.arrive({ Fay: FAR_AWAY });
      await scene.tick();
      for (const room of [roomId, "nowhere"]) {
        expect
          .soft(await upload(scene, "Fay", room, madeUpAudio(10)))
          .toEqual({ ok: false, code: "WRONG_ROOM" });
        expect
          .soft(
            await scene.client("Fay").request("voice:state", { roomId: room }),
          )
          .toEqual({ ok: false, code: "WRONG_ROOM" });
      }
    },
    CASE_MS,
  );

  it(
    "a server with no voice setting says so, takes no memo and pushes nothing",
    async () => {
      const scene = await start(null);
      const roomId = await roomOf(scene, ["Ana", "Ben"]);
      const state = await scene
        .client("Ana")
        .request("voice:state", { roomId });
      expect.soft(state.ok && state.data.isOn).toBe(false);
      expect
        .soft(await upload(scene, "Ana", roomId, madeUpAudio(10)))
        .toEqual({ ok: false, code: "OFF" });
      expect
        .soft(await scene.eventsOf("Ana", voiceChangedEvent, null))
        .toEqual([]);
    },
    CASE_MS,
  );
});
