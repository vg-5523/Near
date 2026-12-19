/**
 * The bounds of a voice memo: the largest piece fits the transport's frame,
 * and what is too long, too large or malformed is refused with its code.
 */

import { afterEach, describe, expect, it } from "vitest";
import { VOICE_SEND_PIECE_BYTES } from "@proximity/shared/protocol";
import { ConfigError } from "../config.ts";
import { ORIGIN, startScene, type RoomScene } from "../testing/roomScene.ts";
import {
  CASE_BARS,
  CASE_VOICE,
  madeUpAudio,
  sendMemo,
  upload,
} from "../testing/voiceCases.ts";
import { checkVoiceConfig } from "../voice/voiceConfig.ts";

let scene: RoomScene | null = null;

async function startRoom(
  change: Partial<typeof CASE_VOICE> = {},
): Promise<{ readonly scene: RoomScene; readonly roomId: string }> {
  scene = await startScene({ config: { voice: { ...CASE_VOICE, ...change } } });
  const roomId = (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
  return { scene, roomId };
}

afterEach(async () => {
  await scene?.stop();
  scene = null;
});

describe("the bounds of a voice memo", () => {
  it("lets the largest voice:piece the schema accepts through, and answers one a byte longer INVALID_PAYLOAD", async () => {
    const { scene } = await startRoom();
    const client = scene.client("Ana");
    const uploadId = "\u0001".repeat(64);
    expect(
      await client.requestRaw("voice:piece", {
        uploadId,
        index: Number.MAX_SAFE_INTEGER,
        data: madeUpAudio(VOICE_SEND_PIECE_BYTES),
      }),
    ).toEqual({ ok: false, code: "NO_UPLOAD" });
    expect(
      await client.requestRaw("voice:piece", {
        uploadId,
        index: 0,
        data: madeUpAudio(VOICE_SEND_PIECE_BYTES + 1),
      }),
    ).toEqual({ ok: false, code: "INVALID_PAYLOAD" });
  });

  it("refuses a memo over the longest, over the largest, and over what the server may hold", async () => {
    const { scene, roomId } = await startRoom({
      maxBytes: 1_000,
      maxTotalBytes: 1_500,
    });
    expect(await upload(scene, "Ana", roomId, madeUpAudio(10), 30_001)).toEqual(
      { ok: false, code: "TOO_LONG" },
    );
    expect(await upload(scene, "Ana", roomId, madeUpAudio(1_001))).toEqual({
      ok: false,
      code: "TOO_BIG",
    });
    await sendMemo(scene, "Ana", roomId, madeUpAudio(1_000));
    expect(await upload(scene, "Ben", roomId, madeUpAudio(501))).toEqual({
      ok: false,
      code: "SERVER_FULL",
    });
    expect((await upload(scene, "Ben", roomId, madeUpAudio(500))).ok).toBe(
      true,
    );
  });

  it("refuses a piece of the wrong length or place, a memo with a piece missing, and an upload that waited too long", async () => {
    const { scene, roomId } = await startRoom();
    const client = scene.client("Ana");
    const started = await client.request("voice:start", {
      roomId,
      durationMs: 1_000,
      bars: CASE_BARS,
      sizeBytes: VOICE_SEND_PIECE_BYTES + 5,
    });
    const uploadId = started.ok ? started.data.uploadId : "";
    for (const [index, bytes] of [
      [0, VOICE_SEND_PIECE_BYTES - 1],
      [1, 6],
      [2, 5],
    ] as const) {
      expect(
        await client.request("voice:piece", {
          uploadId,
          index,
          data: madeUpAudio(bytes),
        }),
      ).toEqual({ ok: false, code: "BAD_PIECE" });
    }
    await client.request("voice:piece", {
      uploadId,
      index: 1,
      data: madeUpAudio(5),
    });
    expect(await client.request("voice:send", { uploadId })).toEqual({
      ok: false,
      code: "INCOMPLETE",
    });
    expect(
      await scene.client("Ben").request("voice:send", { uploadId }),
    ).toEqual({ ok: false, code: "NO_UPLOAD" });
    await scene.advance(CASE_VOICE.uploadMs + scene.tickMs);
    expect(await client.request("voice:send", { uploadId })).toEqual({
      ok: false,
      code: "NO_UPLOAD",
    });
  });

  it("names a setting outside its range", () => {
    expect(() => {
      checkVoiceConfig({ ...CASE_VOICE, sendLimit: 0 });
    }).toThrow(ConfigError);
    expect(() => {
      checkVoiceConfig({ ...CASE_VOICE, playableMs: 1.5 });
    }).toThrow("playableMs");
  });
});
