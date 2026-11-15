/**
 * The times each user's latest messages were delivered, for the send limit
 * (`docs/specs/007-send-limit.md`, rules 1, 4 and 6).
 *
 * It is kept by user id, never by room, so the count follows a person from
 * room to room, and nobody else's messages touch it. Only a delivery is
 * recorded: a refused message counts toward nothing. A user's times are kept
 * oldest first, at most `SEND_LIMIT` of them.
 *
 * Owns: the delivery times and when each is forgotten.
 * Invariants: the map is in the order of each user's newest delivery, oldest
 * first, as long as the clock handed in does not run backwards. So a user
 * whose newest delivery is `SEND_WINDOW` old or more is found at the front and
 * dropped there. After `forgetExpired(nowMs)` the store holds only users with
 * a delivery less than `SEND_WINDOW` before `nowMs`, and at most `SEND_LIMIT`
 * times for each, and a user's times stay until their newest is a window old,
 * so a person who sends just under the window apart keeps times up to about
 * `SEND_LIMIT` windows old.
 *
 * A clock that steps back by S breaks both orders. A person at the limit is
 * then refused for up to S plus the window. A time recorded after the step
 * lies behind a later one, so the oldest-first order of a person's times and
 * the map's order no longer hold: `forgetExpired` can drop a person up to S
 * early, which gives them a fresh count, and a person behind the front can
 * stay longer than their window. Only a clock correction reaches this.
 */

/** What the rooms feature logs when a tick has forgotten users, with how many it forgot and how many it keeps. */
export const SEND_LIMIT_FORGOT = "send limit forgot users";

/** The send limit's two settings. */
export interface SendLimitSettings {
  /** `SEND_LIMIT`: the most messages of one user delivered within the window. */
  readonly sendLimit: number;
  /** `SEND_WINDOW`: the time over which they are counted. */
  readonly sendWindowMs: number;
}

/** The delivery times of each user's latest messages, by user id. */
export class SendLimitStore {
  readonly #settings: SendLimitSettings;
  readonly #deliveries = new Map<string, number[]>();

  constructor(settings: SendLimitSettings) {
    this.#settings = settings;
  }

  /**
   * Whether the user has had `SEND_LIMIT` messages delivered less than
   * `SEND_WINDOW` before `nowMs`, so that their next is refused (rule 1).
   * Forgets every user whose window has passed.
   */
  isTooFast(userId: string, nowMs: number): boolean {
    this.forgetExpired(nowMs);
    const times = this.#deliveries.get(userId);
    if (times === undefined || times.length < this.#settings.sendLimit) {
      return false;
    }
    const oldest = times[0];
    return oldest !== undefined && nowMs - oldest < this.#settings.sendWindowMs;
  }

  /** Records that a message of the user's was delivered at `nowMs`. */
  recordDelivery(userId: string, nowMs: number): void {
    const times = this.#deliveries.get(userId) ?? [];
    times.push(nowMs);
    while (times.length > this.#settings.sendLimit) {
      times.shift();
    }
    this.#deliveries.delete(userId);
    this.#deliveries.set(userId, times);
  }

  /** Forgets every user whose newest delivery was `SEND_WINDOW` or more before `nowMs`; returns how many it forgot. */
  forgetExpired(nowMs: number): number {
    let forgotten = 0;
    for (const [userId, times] of this.#deliveries) {
      const newest = times.at(-1);
      if (
        newest !== undefined &&
        nowMs - newest < this.#settings.sendWindowMs
      ) {
        return forgotten;
      }
      this.#deliveries.delete(userId);
      forgotten += 1;
    }
    return forgotten;
  }

  /** How many users the store holds times for. */
  get userCount(): number {
    return this.#deliveries.size;
  }
}
