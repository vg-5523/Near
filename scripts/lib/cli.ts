/**
 * The shell every tool's command-line entry runs inside: it finds the worktree
 * from the script's own location and turns a failure into one message and a
 * non-zero exit.
 */

import { resolve } from "node:path";
import { ToolError } from "./git.ts";

/**
 * The worktree this copy of the tools belongs to: the folder above `scripts/`.
 *
 * It comes from this file's location, never the current directory, so a tool
 * run from anywhere acts on its own worktree.
 */
export const WORKTREE_ROOT = resolve(import.meta.dirname, "..", "..");

/** Where a tool's failure goes; the console and the process by default. */
export interface ToolOutput {
  readonly error: (...parts: unknown[]) => void;
  readonly fail: () => void;
}

const PROCESS_OUTPUT: ToolOutput = {
  error: (...parts) => {
    console.error(...parts);
  },
  fail: () => {
    process.exitCode = 1;
  },
};

/**
 * Runs a tool's entry and exits non-zero when it fails or returns false.
 *
 * `main` may throw before returning a promise, or not be async at all: both
 * are caught. A `ToolError` prints its message alone; anything else prints its
 * stack, since it is a bug.
 */
export function runTool(
  name: string,
  main: () => boolean | Promise<boolean>,
  output: ToolOutput = PROCESS_OUTPUT,
): Promise<void> {
  // `Promise.try`, which the configured library does not declare yet.
  return new Promise<boolean>((resolvePromise) => {
    resolvePromise(main());
  }).then(
    (succeeded) => {
      if (!succeeded) {
        output.fail();
      }
    },
    (error: unknown) => {
      if (error instanceof ToolError) {
        output.error(`${name}: ${error.message}`);
      } else {
        output.error(`${name} failed:`, error);
      }
      output.fail();
    },
  );
}
