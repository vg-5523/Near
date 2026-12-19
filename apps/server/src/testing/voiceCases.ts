/**
 * What the voice memo tests share: made-up audio, sending it as a phone
 * does, and fetching it back.
 */

import {
  VOICE_BARS,
  VOICE_BAR_MAX,
  VOICE_FETCH_PIECE_BYTES,
  VOICE_SEND_PIECE_CHARS,
  voiceDelivered,
  voicePieceCount,
  type RequestReply,
  type VoiceMemo,
} from "@proximity/shared/protocol";
import { STARTING_VOICE_CONFIG, type VoiceConfig } from "../config.ts";
import type { Mark, RoomScene } from "./roomScene.ts";

/** The spec's starting values. */
export const CASE_VOICE: VoiceConfig = STARTING_VOICE_CONFIG;

/** Made-up audio of `bytes` bytes, different for each `seed`, as base64. */
export function madeUpAudio(bytes: number, seed = 1): string {
  return Buffer.from(
    Uint8Array.from({ length: bytes }, (_, i) => (i * 31 + seed * 97) % 251),
  ).toString("base64");
}

/** The waveform of every memo the tests send. */
export const CASE_BARS: readonly number[] = Array.from(
  { length: VOICE_BARS },
  (_, i) => i % (VOICE_BAR_MAX + 1),
);

/** Opens an upload as `name` and sends every piece of `audio`. Returns the upload's id, or the refusal. */
export async function upload(
  scene: RoomScene,
  name: string,
  roomId: string,
  audio: string,
  durationMs = 12_000,
): Promise<RequestReply<"voice:start">> {
  scene.keepText(audio.slice(0, 40));
  const client = scene.client(name);
  const started = await client.request("voice:start", {
    roomId,
    durationMs,
    bars: CASE_BARS,
    sizeBytes: Buffer.from(audio, "base64").length,
  });
  if (!started.ok) {
    return started;
  }
  const { uploadId } = started.data;
  for (let at = 0; at < audio.length; at += VOICE_SEND_PIECE_CHARS) {
    const reply = await client.request("voice:piece", {
      uploadId,
      index: at / VOICE_SEND_PIECE_CHARS,
      data: audio.slice(at, at + VOICE_SEND_PIECE_CHARS),
    });
    if (!reply.ok) {
      throw new Error(`A piece was refused with ${reply.code}.`);
    }
  }
  return started;
}

/** Sends a memo as `name`, whole. Returns its id; throws for a refusal. */
export async function sendMemo(
  scene: RoomScene,
  name: string,
  roomId: string,
  audio = madeUpAudio(20_000),
): Promise<string> {
  const started = await upload(scene, name, roomId, audio);
  if (!started.ok) {
    throw new Error(`The upload was refused with ${started.code}.`);
  }
  const sent = await scene
    .client(name)
    .request("voice:send", { uploadId: started.data.uploadId });
  if (!sent.ok) {
    throw new Error(`The memo was refused with ${sent.code}.`);
  }
  return sent.data.memoId;
}

/** The memos `name` was told of since `since`. */
export function memosOf(
  scene: RoomScene,
  name: string,
  since: Mark | null = null,
): Promise<VoiceMemo[]> {
  return scene.eventsOf(name, voiceDelivered, since);
}

/** The whole audio of a memo as `name` fetches it, or `GONE`. */
export async function fetchAudio(
  scene: RoomScene,
  name: string,
  memoId: string,
  sizeBytes = 20_000,
): Promise<string> {
  let audio = "";
  const pieces = voicePieceCount(sizeBytes, VOICE_FETCH_PIECE_BYTES);
  for (let index = 0; index < pieces; index += 1) {
    const reply = await scene
      .client(name)
      .request("voice:fetch", { memoId, index });
    if (!reply.ok) {
      return reply.code;
    }
    audio += reply.data.data;
  }
  return audio;
}
