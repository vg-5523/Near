/**
 * Voice memos between the app and the server (`docs/specs/009-voice-memos.md`):
 * what this member may do with them in the room held, sending a recording in
 * pieces, and fetching a memo's audio in pieces.
 *
 * Audio is base64 text here from end to end: the pieces of one memo are cut
 * so that their texts joined are the whole (`protocol/voice.ts`).
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import {
  VOICE_FETCH_PIECE_BYTES,
  VOICE_SEND_PIECE_CHARS,
  voiceChangedEvent,
  voicePieceCount,
  voiceState,
  type RequestReply,
  type VoiceMemo,
  type VoiceState,
} from "@proximity/shared/protocol";
import type { FeatureStateSource } from "./featureStateKeeper";
import type { SocketClient } from "./socketClient";

/** What a member may do with voice memos, room by room. */
export const VOICE_SOURCE: FeatureStateSource<VoiceState> = {
  follow: (client, keep) => client.on(voiceChangedEvent.name, keep),
  ask: async (client, roomId) => {
    const outcome = await client.request(voiceState.name, { roomId });
    return outcome.isDelivered && outcome.reply.ok ? outcome.reply.data : null;
  },
};

/** A finished recording. */
export interface VoiceClip {
  /** The audio as base64. */
  readonly audio: string;
  readonly durationMs: number;
  /** Its waveform, `VOICE_BARS` levels. */
  readonly bars: readonly number[];
}

type RefusalOf<N extends "voice:start" | "voice:piece" | "voice:send"> =
  Extract<RequestReply<N>, { ok: false }>["code"];

/** A refusal code on the way of sending a memo. */
export type VoiceRefusal =
  RefusalOf<"voice:start"> | RefusalOf<"voice:piece"> | RefusalOf<"voice:send">;

/**
 * How sending a memo ended. `notSent`: no answer came before the request that
 * delivers it, so nobody has it. `unknown`: that request was not answered, so
 * the room may have it.
 */
export type VoiceSendResult =
  | { readonly kind: "sent" }
  | { readonly kind: "refused"; readonly code: VoiceRefusal }
  | { readonly kind: "notSent" }
  | { readonly kind: "unknown" };

/** How many pieces are on their way at once. */
const PIECES_AT_ONCE = 4;

/** The bytes that `audio`, as base64, holds. */
export function audioBytes(audio: string): number {
  const padding = audio.endsWith("==") ? 2 : audio.endsWith("=") ? 1 : 0;
  return (audio.length / 4) * 3 - padding;
}

/** Sends `clip` to the room `roomId`, whole. Never rejects. */
export async function sendVoice(
  client: Pick<SocketClient, "request">,
  roomId: string,
  clip: VoiceClip,
): Promise<VoiceSendResult> {
  const { audio, durationMs, bars } = clip;
  const started = await client.request("voice:start", {
    roomId,
    durationMs,
    bars: [...bars],
    sizeBytes: audioBytes(audio),
  });
  if (!started.isDelivered) {
    return { kind: "notSent" };
  }
  if (!started.reply.ok) {
    return { kind: "refused", code: started.reply.code };
  }
  const { uploadId } = started.reply.data;
  const count = Math.ceil(audio.length / VOICE_SEND_PIECE_CHARS);
  for (let first = 0; first < count; first += PIECES_AT_ONCE) {
    const indexes = Array.from(
      { length: Math.min(PIECES_AT_ONCE, count - first) },
      (_, i) => first + i,
    );
    const outcomes = await Promise.all(
      indexes.map((index) =>
        client.request("voice:piece", {
          uploadId,
          index,
          data: audio.slice(
            index * VOICE_SEND_PIECE_CHARS,
            (index + 1) * VOICE_SEND_PIECE_CHARS,
          ),
        }),
      ),
    );
    for (const outcome of outcomes) {
      if (!outcome.isDelivered) {
        return { kind: "notSent" };
      }
      if (!outcome.reply.ok) {
        return { kind: "refused", code: outcome.reply.code };
      }
    }
  }
  const sent = await client.request("voice:send", { uploadId });
  if (!sent.isDelivered) {
    return { kind: "unknown" };
  }
  return sent.reply.ok
    ? { kind: "sent" }
    : { kind: "refused", code: sent.reply.code };
}

/** A memo's audio as the server gave it, or why it did not: `gone` for good, or `failed` this time. */
export type VoiceFetchResult =
  | { readonly kind: "audio"; readonly audio: string }
  | { readonly kind: "gone" }
  | { readonly kind: "failed" };

/** Fetches a memo's audio, whole. Never rejects. */
export async function fetchVoice(
  client: Pick<SocketClient, "request">,
  memo: Pick<VoiceMemo, "memoId" | "sizeBytes">,
): Promise<VoiceFetchResult> {
  const count = voicePieceCount(memo.sizeBytes, VOICE_FETCH_PIECE_BYTES);
  let audio = "";
  for (let index = 0; index < count; index += 1) {
    const outcome = await client.request("voice:fetch", {
      memoId: memo.memoId,
      index,
    });
    if (!outcome.isDelivered) {
      return { kind: "failed" };
    }
    if (!outcome.reply.ok) {
      return { kind: outcome.reply.code === "GONE" ? "gone" : "failed" };
    }
    audio += outcome.reply.data.data;
  }
  return { kind: "audio", audio };
}

/** The memo whose time is over first; `undefined` when there are none. */
export function firstToExpire(
  memos: readonly VoiceMemo[],
): VoiceMemo | undefined {
  return memos.reduce<VoiceMemo | undefined>(
    (first, memo) =>
      first === undefined || memo.expiresAtMs < first.expiresAtMs
        ? memo
        : first,
    undefined,
  );
}
