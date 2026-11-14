/**
 * Interrupts (Ctrl+C, a termination request) noted by a handler and acted on
 * between a tool's steps, so a tool stops where it may and its `finally`
 * blocks, which release its locks, still run.
 *
 * A handler runs only when the event loop does, and the tools' steps are
 * synchronous, so a tool checks between steps through `interrupted`, which
 * gives the loop a turn first.
 */

/**
 * Subscribes to an interrupt and returns the unsubscribe; by default Ctrl+C and
 * a termination request.
 */
export type InterruptSource = (onInterrupt: () => void) => () => void;

/** The process's own interrupts: Ctrl+C and a termination request. */
export const PROCESS_SIGNALS: InterruptSource = (onInterrupt) => {
  process.on("SIGINT", onInterrupt);
  process.on("SIGTERM", onInterrupt);
  return () => {
    process.off("SIGINT", onInterrupt);
    process.off("SIGTERM", onInterrupt);
  };
};

/** An interrupt noted by the handler, acted on between steps. */
export interface InterruptFlag {
  requested: boolean;
}

/** Gives the event loop a turn, then says whether an interrupt was noted. */
export async function interrupted(flag: InterruptFlag): Promise<boolean> {
  await new Promise((resolve) => setImmediate(resolve));
  return flag.requested;
}
