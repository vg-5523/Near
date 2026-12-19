/**
 * The audio the server holds: each person's one open upload, and the memos
 * delivered and not yet dropped (`docs/specs/009-voice-memos.md`, rules 4, 8
 * and 9).
 *
 * A memo knows who may play it, by member key: the members of its room as it
 * was sent, less everyone who has left the room since. Returning does not
 * give it back. A memo nobody may play any more is dropped.
 *
 * Owns: the audio, its total size, and who may play what.
 * Delegates: when an upload or a memo has waited long enough, to the
 * feature's timers; ids, to its caller.
 * Invariants: `heldBytes` counts every open upload at its full stated size
 * from the moment it opens, and every memo, so it never passes
 * `maxTotalBytes`. Audio is in memory only: never in a file, never logged.
 */

import {
  VOICE_FETCH_PIECE_BYTES,
  VOICE_SEND_PIECE_BYTES,
  voicePieceCount,
} from "@proximity/shared/protocol";

/** An upload a person has opened and not sent. */
export interface VoiceUpload {
  readonly uploadId: string;
  readonly roomId: string;
  readonly durationMs: number;
  /** The waveform its sender gave. */
  readonly bars: readonly number[];
  readonly sizeBytes: number;
}

interface OpenUpload extends VoiceUpload {
  readonly audio: Buffer;
  readonly missing: Set<number>;
}

interface HeldMemo {
  readonly roomId: string;
  readonly audio: Buffer;
  readonly players: Set<string>;
}

/** Every open upload and every memo the server holds. */
export class VoiceStore {
  readonly #maxTotalBytes: number;
  readonly #uploads = new Map<string, OpenUpload>();
  readonly #memos = new Map<string, HeldMemo>();
  #heldBytes = 0;

  constructor(maxTotalBytes: number) {
    this.#maxTotalBytes = maxTotalBytes;
  }

  /** The bytes of audio held, every open upload counted at its full size. */
  get heldBytes(): number {
    return this.#heldBytes;
  }

  /** How many memos are held. */
  get memoCount(): number {
    return this.#memos.size;
  }

  /** Opens `upload` as the member's one upload, in place of any other of theirs. Returns `false`, and opens nothing, when its audio would take the server over its limit. */
  open(memberKey: string, upload: VoiceUpload): boolean {
    this.closeUpload(memberKey);
    if (this.#heldBytes + upload.sizeBytes > this.#maxTotalBytes) {
      return false;
    }
    const pieces = voicePieceCount(upload.sizeBytes, VOICE_SEND_PIECE_BYTES);
    this.#heldBytes += upload.sizeBytes;
    this.#uploads.set(memberKey, {
      ...upload,
      audio: Buffer.alloc(upload.sizeBytes),
      missing: new Set(Array.from({ length: pieces }, (_, index) => index)),
    });
    return true;
  }

  /** The member's open upload with this id; `null` when there is none. */
  upload(memberKey: string, uploadId: string): VoiceUpload | null {
    return this.#openUpload(memberKey, uploadId);
  }

  /** Puts a piece in its place. Returns `false`, and changes nothing, when the upload has no such piece or the piece is not as long as it must be. */
  put(
    memberKey: string,
    uploadId: string,
    index: number,
    data: string,
  ): boolean {
    const upload = this.#openUpload(memberKey, uploadId);
    if (upload === null) {
      return false;
    }
    const start = index * VOICE_SEND_PIECE_BYTES;
    const length = Math.min(VOICE_SEND_PIECE_BYTES, upload.sizeBytes - start);
    const piece = Buffer.from(data, "base64");
    if (length <= 0 || piece.length !== length) {
      return false;
    }
    piece.copy(upload.audio, start);
    upload.missing.delete(index);
    return true;
  }

  /** Whether every piece of the member's open upload has come. */
  isWhole(memberKey: string, uploadId: string): boolean {
    return this.#openUpload(memberKey, uploadId)?.missing.size === 0;
  }

  /** Drops the member's open upload, when `uploadId` is not given or names it. */
  closeUpload(memberKey: string, uploadId?: string): void {
    const upload = this.#uploads.get(memberKey);
    if (
      upload !== undefined &&
      (uploadId === undefined || upload.uploadId === uploadId)
    ) {
      this.#uploads.delete(memberKey);
      this.#heldBytes -= upload.sizeBytes;
    }
  }

  /** Turns the member's whole upload into the memo `memoId`, which `players` may play. Does nothing for an upload that is not open. */
  deliver(
    memberKey: string,
    uploadId: string,
    memoId: string,
    players: readonly string[],
  ): void {
    const upload = this.#openUpload(memberKey, uploadId);
    if (upload === null) {
      return;
    }
    this.#uploads.delete(memberKey);
    this.#memos.set(memoId, {
      roomId: upload.roomId,
      audio: upload.audio,
      players: new Set(players),
    });
  }

  /** One piece of a memo's audio, as base64; `null` when the member may not play it, or it is gone, or has no such piece. */
  piece(memoId: string, memberKey: string, index: number): string | null {
    const memo = this.#memos.get(memoId);
    const start = index * VOICE_FETCH_PIECE_BYTES;
    if (
      memo === undefined ||
      !memo.players.has(memberKey) ||
      start >= memo.audio.length
    ) {
      return null;
    }
    return memo.audio
      .subarray(start, start + VOICE_FETCH_PIECE_BYTES)
      .toString("base64");
  }

  /** Drops a memo; does nothing when it is gone. */
  drop(memoId: string): void {
    const memo = this.#memos.get(memoId);
    if (memo !== undefined) {
      this.#memos.delete(memoId);
      this.#heldBytes -= memo.audio.length;
    }
  }

  /** Takes a member who left `roomId` off its memos. Returns the memos dropped because nobody may play them now. */
  memberLeft(roomId: string, memberKey: string): readonly string[] {
    return this.#dropWhere(
      roomId,
      ({ players }) => players.delete(memberKey) && players.size === 0,
    );
  }

  /** Drops every memo of a room that ended, and returns them. */
  roomEnded(roomId: string): readonly string[] {
    return this.#dropWhere(roomId, () => true);
  }

  #dropWhere(
    roomId: string,
    isDropped: (memo: HeldMemo) => boolean,
  ): readonly string[] {
    const dropped: string[] = [];
    for (const [memoId, memo] of this.#memos) {
      if (memo.roomId === roomId && isDropped(memo)) {
        dropped.push(memoId);
      }
    }
    for (const memoId of dropped) {
      this.drop(memoId);
    }
    return dropped;
  }

  #openUpload(memberKey: string, uploadId: string): OpenUpload | null {
    const upload = this.#uploads.get(memberKey);
    return upload?.uploadId === uploadId ? upload : null;
  }
}
