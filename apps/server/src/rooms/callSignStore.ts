/**
 * The call sign of each living room, as "Kilo 7": a word of the list and a
 * number, drawn when the room begins and kept until it ends
 * (`docs/specs/014-room-call-signs.md`).
 *
 * It follows the rooms' ids alone, so a room that takes in another or parts
 * with some of its people keeps its call sign, and a call sign can follow from
 * neither where a room is, when it began nor who is in it.
 *
 * Owns: the words, which call sign each living room has, and which rest.
 * Invariants: no two living rooms share a call sign. A drawn one is neither in
 * use nor resting; with none free the one that has rested longest is given,
 * and with none resting either the lowest number above the highest drawn.
 */

import type { Random } from "../random.ts";

/**
 * The words of the radio alphabet a room may be called by.
 *
 * The list may hold no given name, no name of a people, no place or kind of
 * place, nothing a person of 14 would mind their room being called, and no
 * word people's nicknames are made from, which a test holds.
 */
export const CALL_SIGN_WORDS = [
  "Alfa",
  "Bravo",
  "Delta",
  "Echo",
  "Foxtrot",
  "Golf",
  "Kilo",
  "Tango",
  "Uniform",
  "X-ray",
] as const;

/** How call signs are drawn and how long they rest. */
export interface CallSignSettings {
  /** The highest number drawn. */
  readonly maxNumber: number;
  /** Numbers up to the highest that are never drawn. */
  readonly skippedNumbers: readonly number[];
  /** How long after its room ends a call sign is not drawn again. */
  readonly restMs: number;
}

/** The spec's starting values. */
export const STARTING_CALL_SIGNS: CallSignSettings = Object.freeze({
  maxNumber: 99,
  skippedNumbers: Object.freeze([69, 88]),
  restMs: 6 * 60 * 60_000,
});

/** The call signs of one server's rooms. */
export class CallSignStore {
  readonly #random: Random;
  readonly #settings: CallSignSettings;
  readonly #numbers: readonly number[];
  readonly #byRoom = new Map<string, string>();
  /** When each resting call sign's room ended, the longest rested first. */
  readonly #endedAtMs = new Map<string, number>();

  constructor(random: Random, settings: CallSignSettings) {
    this.#random = random;
    this.#settings = settings;
    this.#numbers = Array.from(
      { length: settings.maxNumber },
      (_, i) => i + 1,
    ).filter((number) => !settings.skippedNumbers.includes(number));
  }

  /** The call sign of the living room `roomId`; `null` for any other. */
  callSignOf(roomId: string): string | null {
    return this.#byRoom.get(roomId) ?? null;
  }

  /** Follows a calculation at `nowMs` that left the rooms `roomIds`: the call signs of rooms that ended start their rest, and each new room is given one, in the order handed in. */
  follow(roomIds: readonly string[], nowMs: number): void {
    const living = new Set(roomIds);
    for (const [roomId, callSign] of this.#byRoom) {
      if (!living.has(roomId)) {
        this.#byRoom.delete(roomId);
        this.#endedAtMs.set(callSign, nowMs);
      }
    }
    for (const [callSign, endedAtMs] of this.#endedAtMs) {
      if (nowMs - endedAtMs >= this.#settings.restMs) {
        this.#endedAtMs.delete(callSign);
      }
    }
    for (const roomId of roomIds) {
      if (!this.#byRoom.has(roomId)) {
        this.#byRoom.set(roomId, this.#next());
      }
    }
  }

  /** A call sign for a room that begins: a word with a number free, then one of its free numbers. */
  #next(): string {
    const used = new Set(this.#byRoom.values());
    const free = CALL_SIGN_WORDS.map((word) =>
      this.#numbers
        .map((number) => `${word} ${String(number)}`)
        .filter((sign) => !used.has(sign) && !this.#endedAtMs.has(sign)),
    ).filter((signs) => signs.length > 0);
    if (free.length > 0) {
      const ofWord = free[this.#random.below(free.length)] ?? [];
      const drawn = ofWord[this.#random.below(ofWord.length)];
      if (drawn !== undefined) {
        return drawn;
      }
    }
    for (const rested of this.#endedAtMs.keys()) {
      this.#endedAtMs.delete(rested);
      return rested;
    }
    let number = this.#settings.maxNumber + 1;
    while (used.has(`${CALL_SIGN_WORDS[0]} ${String(number)}`)) {
      number += 1;
    }
    return `${CALL_SIGN_WORDS[0]} ${String(number)}`;
  }
}
