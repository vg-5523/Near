/**
 * When the messages of each room were sent lately, and by whom, to count them
 * for whoever comes in (`docs/specs/017-room-pulse.md`).
 *
 * Owns: the times, kept for `PULSE_WINDOW_MS` and, in one room, for the
 * newest `MAX_PULSE_MESSAGES`.
 */

import { MAX_PULSE_MESSAGES } from "@proximity/shared/protocol";

/** How far back messages are counted. */
export const PULSE_WINDOW_MS = 10 * 60_000;

interface Beat {
  readonly memberKey: string;
  readonly atMs: number;
}

/** One server's pulses. */
export class PulseStore {
  readonly #rooms = new Map<string, readonly Beat[]>();

  /** Records a message of `memberKey`'s in the room. */
  beat(roomId: string, memberKey: string, atMs: number): void {
    this.#keep(roomId, [...this.#lately(roomId, atMs), { memberKey, atMs }]);
  }

  /** The room's messages are counted in `intoRoomId` from now on; with `null`, nowhere. */
  roomEnded(roomId: string, intoRoomId: string | null, nowMs: number): void {
    const ended = this.#lately(roomId, nowMs);
    this.#rooms.delete(roomId);
    if (intoRoomId !== null) {
      this.#keep(
        intoRoomId,
        [...ended, ...this.#lately(intoRoomId, nowMs)].sort(
          (a, b) => a.atMs - b.atMs,
        ),
      );
    }
  }

  /** How many messages were sent in the room within the window by anybody `isHeard` holds for. */
  count(
    roomId: string,
    nowMs: number,
    isHeard: (memberKey: string) => boolean,
  ): number {
    return this.#lately(roomId, nowMs).filter(({ memberKey }) =>
      isHeard(memberKey),
    ).length;
  }

  #lately(roomId: string, nowMs: number): readonly Beat[] {
    return (this.#rooms.get(roomId) ?? []).filter(
      ({ atMs }) => nowMs - atMs < PULSE_WINDOW_MS,
    );
  }

  #keep(roomId: string, beats: readonly Beat[]): void {
    if (beats.length === 0) {
      this.#rooms.delete(roomId);
    } else {
      this.#rooms.set(roomId, beats.slice(-MAX_PULSE_MESSAGES));
    }
  }
}
