/**
 * The shouts still fresh, when each member last shouted, and how many shouts
 * each room was told lately (`docs/specs/012-shout.md`).
 *
 * Times are handed in. Everything is kept by member key and room id, and goes
 * when its time is over: a shout after `lifeMs`, a member's wait after
 * `cooldownMs`, a room's count after `roomWindowMs` or when the room ends.
 *
 * Owns: all of it, and who has heard each fresh shout.
 */

import type { ShoutConfig } from "../config.ts";

/** A shout that is still given to whoever joins a room it reached. */
export interface FreshShout {
  readonly id: string;
  readonly sentAtMs: number;
  readonly text: string;
  /** The sender's member key: never told outside their room. */
  readonly sender: string;
  readonly nickname: string;
  /** The room it was shouted from. */
  readonly homeRoomId: string;
  /** Every room it reached, its own included. */
  readonly roomIds: ReadonlySet<string>;
  /** The members it was given to, connected or not, and those it was kept from. */
  readonly heardBy: Set<string>;
}

/** One server's shouts. */
export class ShoutStore {
  readonly #settings: ShoutConfig;
  #fresh: readonly FreshShout[] = [];
  readonly #lastAtMs = new Map<string, number>();
  readonly #toldAtMs = new Map<string, readonly number[]>();

  constructor(settings: ShoutConfig) {
    this.#settings = settings;
  }

  /** When `memberKey` may shout again; `null` when they may at `nowMs`. */
  nextAtMs(memberKey: string, nowMs: number): number | null {
    const last = this.#lastAtMs.get(memberKey);
    if (last === undefined || nowMs - last >= this.#settings.cooldownMs) {
      return null;
    }
    return last + this.#settings.cooldownMs;
  }

  /** Whether the room `roomId` may be told one more shout from another room at `nowMs`, which counts it when it may. */
  admit(roomId: string, nowMs: number): boolean {
    const { roomLimit, roomWindowMs } = this.#settings;
    const times = (this.#toldAtMs.get(roomId) ?? []).filter(
      (atMs) => nowMs - atMs < roomWindowMs,
    );
    if (times.length >= roomLimit) {
      return false;
    }
    this.#toldAtMs.set(roomId, [...times, nowMs]);
    return true;
  }

  /** Keeps a shout that goes out, and starts its sender's wait. */
  add(shout: FreshShout): void {
    this.#fresh = [...this.#fresh, shout];
    this.#lastAtMs.set(shout.sender, shout.sentAtMs);
  }

  /** The shouts fresh at `nowMs` that reached `roomId`, oldest first. */
  freshIn(roomId: string, nowMs: number): readonly FreshShout[] {
    return this.#fresh.filter(
      ({ roomIds, sentAtMs }) =>
        roomIds.has(roomId) && nowMs - sentAtMs < this.#settings.lifeMs,
    );
  }

  /** Forgets what is over at `nowMs`. */
  forgetExpired(nowMs: number): void {
    const { lifeMs, cooldownMs, roomWindowMs } = this.#settings;
    this.#fresh = this.#fresh.filter(
      ({ sentAtMs }) => nowMs - sentAtMs < lifeMs,
    );
    for (const [memberKey, atMs] of this.#lastAtMs) {
      if (nowMs - atMs >= cooldownMs) {
        this.#lastAtMs.delete(memberKey);
      }
    }
    for (const [roomId, times] of this.#toldAtMs) {
      if (times.every((atMs) => nowMs - atMs >= roomWindowMs)) {
        this.#toldAtMs.delete(roomId);
      }
    }
  }

  /** Forgets the count of a room that ended. */
  roomEnded(roomId: string): void {
    this.#toldAtMs.delete(roomId);
  }
}
