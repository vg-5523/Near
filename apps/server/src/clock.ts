/**
 * The server's only source of time and of recurring work.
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

/** Stops a recurring task. Calling it again does nothing. */
export type Cancel = () => void;

/** Runs tasks on a fixed interval. */
export interface Scheduler {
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
