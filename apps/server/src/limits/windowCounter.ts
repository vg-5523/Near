/**
 * A count per key of what was taken in the current window, for a limit of the
 * form "at most N in a minute from one address".
 *
 * The window is fixed: it starts at a key's first take after its last window
 * ended, and lasts `windowMs`. So a client may take up to twice the limit
 * across the edge of two windows, and never more.
 *
 * Owns: each key's window start and count.
 * Invariants: the map is in the order of each key's window start, oldest
 * first, as long as the clock handed in does not run backwards, so the keys
 * whose window has ended are found at the front and dropped there at every
 * call. It never holds more than `maxKeys` keys: a new key that finds it full
 * pushes out the key whose window began first. Under a flood of distinct keys
 * that gives a pushed-out key a fresh count early, which a flood from that many
 * addresses gets anyway.
 */

/** One key's window. */
interface Window {
  readonly startMs: number;
  count: number;
}

/** What a take answers: taken, or refused with how long until the key's window ends. */
export type Take =
  | { readonly isTaken: true }
  | { readonly isTaken: false; readonly retryAfterMs: number };

/** The counts of the current window, by key. */
export class WindowCounter {
  private readonly windows = new Map<string, Window>();
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly maxKeys: number;

  /** Counts up to `limit` per key in each window of `windowMs`, for at most `maxKeys` keys at once. */
  constructor(settings: {
    readonly limit: number;
    readonly windowMs: number;
    readonly maxKeys: number;
  }) {
    this.limit = settings.limit;
    this.windowMs = settings.windowMs;
    this.maxKeys = settings.maxKeys;
  }

  /** How many keys are kept now. */
  get keyCount(): number {
    return this.windows.size;
  }

  /**
   * Whether one more may be taken for `key` now, without taking it. Returns
   * `null` when it may, or how long until the key's window ends.
   */
  wait(key: string, nowMs: number): number | null {
    this.forgetEnded(nowMs);
    const window = this.windows.get(key);
    if (window === undefined || window.count < this.limit) {
      return null;
    }
    return window.startMs + this.windowMs - nowMs;
  }

  /** Counts one for `key` now, whatever its count. */
  record(key: string, nowMs: number): void {
    this.forgetEnded(nowMs);
    const window = this.windows.get(key);
    if (window !== undefined) {
      window.count += 1;
      return;
    }
    while (this.windows.size >= this.maxKeys) {
      const oldest = this.windows.keys().next();
      if (oldest.done === true) {
        break;
      }
      this.windows.delete(oldest.value);
    }
    this.windows.set(key, { startMs: nowMs, count: 1 });
  }

  /** Takes one for `key` when its window has room, and says so; a refusal counts nothing. */
  take(key: string, nowMs: number): Take {
    const retryAfterMs = this.wait(key, nowMs);
    if (retryAfterMs !== null) {
      return { isTaken: false, retryAfterMs };
    }
    this.record(key, nowMs);
    return { isTaken: true };
  }

  /** Drops every key whose window has ended by `nowMs`, from the front. */
  private forgetEnded(nowMs: number): void {
    for (const [key, window] of this.windows) {
      if (window.startMs + this.windowMs > nowMs) {
        return;
      }
      this.windows.delete(key);
    }
  }
}
