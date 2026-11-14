/**
 * The server's only source of time, of work done once after a delay, and of
 * recurring work.
 *
 * Everything on the server that needs the time or a timer is handed a `Clock`
 * and a `Scheduler`, so that a test can drive time. `main.ts` hands in the real
 * ones defined here; the test harness hands in its own.
 */

/** Gives the current time. */
export interface Clock {
  /** The current time, in epoch milliseconds. */
  now(): number;
}

/** Stops a task that has not run yet, or a recurring one. Calling it again, or after a one-off task has run, does nothing. */
export type Cancel = () => void;

/** The longest delay a one-off task takes, in milliseconds: the longest a Node timer waits. */
export const MAX_DELAY_MS = 2_147_483_647;

/**
 * Throws unless `delayMs` is a delay a one-off task takes.
 *
 * @throws RangeError for a delay below 0, above `MAX_DELAY_MS`, or not a number.
 */
export function checkDelay(delayMs: number): void {
  if (!(delayMs >= 0 && delayMs <= MAX_DELAY_MS)) {
    throw new RangeError(
      `A one-off task needs a delay from 0 to ${String(MAX_DELAY_MS)} ms (got ${String(delayMs)}).`,
    );
  }
}

/** Runs tasks once after a delay, or on a fixed interval. */
export interface Scheduler {
  /**
   * Runs `task` once, `delayMs` after this call, unless the returned function
   * is called first.
   *
   * The task must not reject: the server's guard catches and logs every failure
   * before it reaches the scheduler.
   *
   * @throws RangeError for a delay `checkDelay` refuses.
   */
  after(delayMs: number, task: () => Promise<void>): Cancel;
  /**
   * Runs `task` every `intervalMs`, first `intervalMs` after this call, until
   * the returned function is called.
   *
   * The task must not reject: the server's guard catches and logs every failure
   * before it reaches the scheduler.
   */
  every(intervalMs: number, task: () => Promise<void>): Cancel;
}

/** The real clock. */
export const systemClock: Clock = {
  now: () => Date.now(),
};

/**
 * The real scheduler, on Node's timers.
 *
 * A tick that comes while the task's previous run is still pending is skipped,
 * so a run never overlaps the one before it, as on the test clock, which waits
 * for each run.
 */
export const systemScheduler: Scheduler = {
  after(delayMs, task) {
    checkDelay(delayMs);
    const timer = setTimeout(() => {
      void task();
    }, delayMs);
    return () => {
      clearTimeout(timer);
    };
  },
  every(intervalMs, task) {
    let isRunning = false;
    const timer = setInterval(() => {
      if (isRunning) {
        return;
      }
      isRunning = true;
      void task().finally(() => {
        isRunning = false;
      });
    }, intervalMs);
    return () => {
      clearInterval(timer);
    };
  },
};
