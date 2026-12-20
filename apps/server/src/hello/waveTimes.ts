/**
 * When each member last waved, in any room (`docs/specs/016-wave.md`, rule 3).
 */

/** How long a member waits between two waves. */
export const WAVE_COOLDOWN_MS = 5 * 60_000;

/** One server's waits between waves. */
export class WaveTimes {
  readonly #lastAtMs = new Map<string, number>();

  /** Records a wave of the member's. */
  waved(memberKey: string, atMs: number): void {
    this.#lastAtMs.set(memberKey, atMs);
  }

  /** When the member may wave again; `null` when they may at `nowMs`. */
  nextAtMs(memberKey: string, nowMs: number): number | null {
    const last = this.#lastAtMs.get(memberKey);
    return last === undefined || nowMs - last >= WAVE_COOLDOWN_MS
      ? null
      : last + WAVE_COOLDOWN_MS;
  }

  /** Forgets the waits that are over. */
  forgetExpired(nowMs: number): void {
    for (const memberKey of this.#lastAtMs.keys()) {
      if (this.nextAtMs(memberKey, nowMs) === null) {
        this.#lastAtMs.delete(memberKey);
      }
    }
  }
}
