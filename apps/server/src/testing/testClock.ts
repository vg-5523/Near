/**
 * A clock and scheduler that a test drives by hand.
 *
 * Time moves only when the test calls `set` or `advance`. `advance` runs every
 * task that falls due on the way, one-off and recurring alike, in time order
 * (tasks due at the same moment in the order they were scheduled), waiting for
 * each before the next. A one-off task set by a task runs in the same
 * `advance` when it falls due within it; one set for 0 ms outside any
 * `advance` runs at the next, `advance(0)` included.
 *
 * A timer leaves the clock's list once it has run as a one-off or been
 * cancelled, so a test that sets many keeps no more than are waiting.
 */

import {
  checkDelay,
  type Cancel,
  type Clock,
  type Scheduler,
} from "../clock.ts";

/** A clock and scheduler under the test's control. */
export interface TestClock extends Clock, Scheduler {
  /**
   * Moves the time to `ms` without running any task. A task that falls due
   * before `ms` runs on the next `advance`.
   */
  set(ms: number): void;
  /** Moves the time forward by `ms`, running every task that falls due, in order. */
  advance(ms: number): Promise<void>;
  /** How many timers are waiting: recurring ones not cancelled, and one-off ones neither run nor cancelled. */
  waiting(): number;
}

interface Timer {
  readonly order: number;
  /** The interval of a recurring task; `null` for a one-off. */
  readonly intervalMs: number | null;
  readonly task: () => Promise<void>;
  dueMs: number;
}

/** Makes a test clock that starts at `startMs`. */
export function createTestClock(startMs: number): TestClock {
  let nowMs = startMs;
  let nextOrder = 0;
  const timers = new Set<Timer>();

  function nextDue(untilMs: number): Timer | null {
    let earliest: Timer | null = null;
    for (const timer of timers) {
      if (
        timer.dueMs <= untilMs &&
        (earliest === null ||
          timer.dueMs < earliest.dueMs ||
          (timer.dueMs === earliest.dueMs && timer.order < earliest.order))
      ) {
        earliest = timer;
      }
    }
    return earliest;
  }

  function add(
    delayMs: number,
    intervalMs: number | null,
    task: () => Promise<void>,
  ): Cancel {
    const timer: Timer = {
      order: nextOrder++,
      intervalMs,
      task,
      dueMs: nowMs + delayMs,
    };
    timers.add(timer);
    return () => {
      timers.delete(timer);
    };
  }

  return {
    now: () => nowMs,
    set(ms) {
      nowMs = ms;
    },
    async advance(ms) {
      const untilMs = nowMs + ms;
      for (
        let timer = nextDue(untilMs);
        timer !== null;
        timer = nextDue(untilMs)
      ) {
        nowMs = Math.max(nowMs, timer.dueMs);
        if (timer.intervalMs === null) {
          timers.delete(timer);
        } else {
          timer.dueMs += timer.intervalMs;
        }
        await timer.task();
      }
      nowMs = untilMs;
    },
    after(delayMs, task) {
      checkDelay(delayMs);
      return add(delayMs, null, task);
    },
    every(intervalMs, task): Cancel {
      if (!(intervalMs > 0)) {
        throw new RangeError(
          `A recurring task needs an interval above 0 ms (got ${String(intervalMs)}).`,
        );
      }
      return add(intervalMs, intervalMs, task);
    },
    waiting: () => timers.size,
  };
}
