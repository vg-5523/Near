/**
 * When each person's latest voice memos were delivered, for the send limit
 * (`docs/specs/009-voice-memos.md`, rule 7).
 *
 * It is kept by member key, which is a person's for as long as the server
 * runs, so the count follows them from room to room. Only a delivery is recorded.
 *
 * Owns: the delivery times and when each is forgotten.
 * Invariants: a member's times are oldest first and at most `sendLimit`, and
 * every time read is less than `sendWindowMs` old.
 */

import type { VoiceConfig } from "../config.ts";

/** The delivery times of each person's latest memos. */
export class VoiceCounts {
  readonly #settings: Pick<VoiceConfig, "sendLimit" | "sendWindowMs">;
  readonly #deliveries = new Map<string, readonly number[]>();

  constructor(settings: Pick<VoiceConfig, "sendLimit" | "sendWindowMs">) {
    this.#settings = settings;
  }

  /** When the member may send again; `null` when they may at `nowMs`. */
  nextAtMs(memberKey: string, nowMs: number): number | null {
    const times = this.#recent(memberKey, nowMs);
    const oldest = times[0];
    return oldest === undefined || times.length < this.#settings.sendLimit
      ? null
      : oldest + this.#settings.sendWindowMs;
  }

  /** Records that a memo of the member's was delivered at `nowMs`, and forgets every person whose memos are all a window old. */
  recordDelivery(memberKey: string, nowMs: number): void {
    for (const known of [...this.#deliveries.keys()]) {
      this.#recent(known, nowMs);
    }
    const times = [...this.#recent(memberKey, nowMs), nowMs];
    this.#deliveries.set(memberKey, times.slice(-this.#settings.sendLimit));
  }

  /** How many people the store holds times for. */
  get memberCount(): number {
    return this.#deliveries.size;
  }

  /** The member's times less than a window old, with the older ones forgotten. */
  #recent(memberKey: string, nowMs: number): readonly number[] {
    const times = this.#deliveries.get(memberKey) ?? [];
    const recent = times.filter(
      (atMs) => nowMs - atMs < this.#settings.sendWindowMs,
    );
    if (recent.length === 0) {
      this.#deliveries.delete(memberKey);
    } else if (recent.length < times.length) {
      this.#deliveries.set(memberKey, recent);
    }
    return recent;
  }
}
