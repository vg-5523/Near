/**
 * Voice memos (`docs/specs/009-voice-memos.md`): a member records a few
 * seconds and sends them to their room, where the members whose app was open
 * then can tap to play them until they expire.
 *
 * A frame a phone sends is at most `MAX_MESSAGE_BYTES` in
 * `apps/server/src/transport.ts`, 16,384 bytes, so a memo goes up in pieces:
 * `voice:start` says how large it is, `voice:piece` carries each piece, and
 * `voice:send` delivers it. The room is told of it by `voice:delivered`,
 * which carries no audio; a phone fetches the audio with `voice:fetch`, a
 * piece at a time, when its reader taps it.
 *
 * Audio travels as base64. Both piece lengths are whole multiples of 3
 * bytes, so the pieces' texts joined are the base64 of the whole, and no
 * phone has to handle a byte. The audio is AAC in an MP4 container, as
 * phones record it.
 *
 * A memo's id is drawn at random and is told only to the phones the memo was
 * delivered to: knowing it is part of being allowed to play it. Never log it.
 */

import { z } from "zod";
import { defineEvent, defineRequest, timeMsSchema } from "./common.ts";
import { sentRoomIdSchema } from "./messages.ts";
import { memberKeySchema, nicknameSchema, roomIdSchema } from "./rooms.ts";

/**
 * The bytes of audio in every piece a phone sends but the last. As base64 it
 * is 12,000 characters, which leaves 4,384 bytes of the frame for an upload
 * id, an index, the field names, the event name and socket.io's framing.
 * `apps/server/src/handlers/voice.limits.test.ts` sends the largest piece.
 */
export const VOICE_SEND_PIECE_BYTES = 9_000;

/** The bytes of audio in every piece the server sends but the last. */
export const VOICE_FETCH_PIECE_BYTES = 48_000;

/** How many bars a memo's waveform is drawn with. */
export const VOICE_BARS = 32;

/** The height of a waveform's tallest bar; 0 is silence. */
export const VOICE_BAR_MAX = 15;

/** The most bytes a memo may be said to have on the wire; the server's own limit is below it. */
export const MAX_VOICE_TRANSPORT_BYTES = 10_000_000;

/** The base64 characters of `bytes` bytes. */
function base64Length(bytes: number): number {
  return Math.ceil(bytes / 3) * 4;
}

/** The base64 characters in every piece a phone sends but the last. */
export const VOICE_SEND_PIECE_CHARS = base64Length(VOICE_SEND_PIECE_BYTES);

/** How many pieces of `pieceBytes` bytes hold `sizeBytes` bytes. */
export function voicePieceCount(sizeBytes: number, pieceBytes: number): number {
  return Math.ceil(sizeBytes / pieceBytes);
}

/** An id the server draws for a memo or an upload: 128 random bits in hex. */
export const voiceIdSchema = z.string().regex(/^[0-9a-f]{32}$/u);

/** An id as an app sends it: any short string, so that one that is not known is refused with its code. */
const sentVoiceIdSchema = z.string().max(64);

const base64Schema = (maxBytes: number) =>
  z
    .string()
    .min(1)
    .max(base64Length(maxBytes))
    .regex(/^[A-Za-z0-9+/]+={0,2}$/u);

const sizeBytesSchema = z.number().int().min(1).max(MAX_VOICE_TRANSPORT_BYTES);
const durationMsSchema = z.number().int().min(1);
/** How loud each of `VOICE_BARS` equal parts of a memo is, as its sender's phone heard it; all 0 when the phone did not say. */
const barsSchema = z
  .array(z.number().int().min(0).max(VOICE_BAR_MAX))
  .length(VOICE_BARS)
  .readonly();
const indexSchema = z.number().int().min(0);

/** A memo as the room is told of it: who sent it, when, how long and how loud it is, and until when it can be played. */
const voiceMemoSchema = z
  .object({
    memoId: voiceIdSchema,
    roomId: roomIdSchema,
    memberKey: memberKeySchema,
    nickname: nicknameSchema,
    sentAtMs: timeMsSchema,
    durationMs: durationMsSchema,
    bars: barsSchema,
    sizeBytes: sizeBytesSchema,
    /** When the server drops the audio, by the server's clock. */
    expiresAtMs: timeMsSchema,
  })
  .readonly();

/** A memo, as the room is told of it. */
export type VoiceMemo = z.output<typeof voiceMemoSchema>;

/** Sent once to every connected member of the room a memo was sent to, its sender included, at that moment. */
export const voiceDelivered = defineEvent({
  name: "voice:delivered",
  payload: voiceMemoSchema,
});

/** What one member may do with voice memos in one room. */
const voiceStateSchema = z
  .object({
    roomId: roomIdSchema,
    /** Whether this server takes voice memos at all. */
    isOn: z.boolean(),
    /** The longest recording that may be sent. */
    maxDurationMs: durationMsSchema,
    /** The most memos one person may send within `sendWindowMs`, in whatever rooms. */
    sendLimit: z.number().int().min(1),
    sendWindowMs: z.number().int().min(1),
    /** When this member may send again, by the server's clock; `null` when they may now. */
    nextAtMs: timeMsSchema.nullable(),
  })
  .readonly();

/** What one member may do with voice memos in one room. */
export type VoiceState = z.output<typeof voiceStateSchema>;

/** Sent to a member as they enter a room, behind their room state, and after each memo of theirs is delivered. Never sent while the server takes none. */
export const voiceChangedEvent = defineEvent({
  name: "voice:changed",
  payload: voiceStateSchema,
});

/** Asks what the member may do with voice memos in the room they believe they are in. Refused `WRONG_ROOM` when they are not in it. */
export const voiceState = defineRequest({
  name: "voice:state",
  payload: z.object({ roomId: sentRoomIdSchema }).readonly(),
  data: voiceStateSchema,
  codes: ["WRONG_ROOM"],
});

/**
 * Opens an upload for one memo to the room the member believes they are in,
 * in place of any upload of theirs still open.
 *
 * Refused, with the first that applies: `OFF` (the server takes no memos),
 * `WRONG_ROOM` (the member has no room, or it is not this one), `TOO_MANY`
 * (the send limit, rule 7), `TOO_LONG`, `TOO_BIG` (more bytes than a memo may
 * have), `SERVER_FULL` (the audio the whole server holds is at its limit).
 */
export const voiceStart = defineRequest({
  name: "voice:start",
  payload: z
    .object({
      roomId: sentRoomIdSchema,
      durationMs: durationMsSchema,
      bars: barsSchema,
      sizeBytes: sizeBytesSchema,
    })
    .readonly(),
  data: z.object({ uploadId: voiceIdSchema }).readonly(),
  codes: [
    "OFF",
    "WRONG_ROOM",
    "TOO_MANY",
    "TOO_LONG",
    "TOO_BIG",
    "SERVER_FULL",
  ],
});

/**
 * Carries one piece of an open upload, in any order.
 *
 * Refused `NO_UPLOAD` when the upload is not the member's open one, or has
 * waited too long, and `BAD_PIECE` when the index or the piece's length is
 * not one the memo's size gives.
 */
export const voicePiece = defineRequest({
  name: "voice:piece",
  payload: z
    .object({
      uploadId: sentVoiceIdSchema,
      index: indexSchema,
      data: base64Schema(VOICE_SEND_PIECE_BYTES),
    })
    .readonly(),
  data: z.object({}).readonly(),
  codes: ["NO_UPLOAD", "BAD_PIECE"],
});

/**
 * Delivers an upload to the room it was opened for.
 *
 * Refused, with the first that applies: `NO_UPLOAD`, `WRONG_ROOM` (the member
 * has left that room since), `INCOMPLETE` (a piece is missing). The upload is
 * gone after any answer but `INCOMPLETE`, so one upload is one memo at most,
 * and the send limit checked as it opened still holds.
 */
export const voiceSend = defineRequest({
  name: "voice:send",
  payload: z.object({ uploadId: sentVoiceIdSchema }).readonly(),
  data: z.object({ memoId: voiceIdSchema }).readonly(),
  codes: ["NO_UPLOAD", "WRONG_ROOM", "INCOMPLETE"],
});

/**
 * Asks for one piece of a memo's audio, the pieces being
 * `VOICE_FETCH_PIECE_BYTES` long.
 *
 * Refused `GONE` whatever the reason: the memo expired, its room ended, the
 * asker left the room it was sent to, it never was, or it has no such piece.
 */
export const voiceFetch = defineRequest({
  name: "voice:fetch",
  payload: z
    .object({ memoId: sentVoiceIdSchema, index: indexSchema })
    .readonly(),
  data: z.object({ data: base64Schema(VOICE_FETCH_PIECE_BYTES) }).readonly(),
  codes: ["GONE"],
});
