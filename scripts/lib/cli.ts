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

/**
 * Runs a tool's entry and exits non-zero when it fails or returns false.
 *
 * A `ToolError` prints its message alone; anything else prints its stack, since
 * it is a bug.
 */
export function runTool(name: string, main: () => Promise<boolean>): void {
  main().then(
    (succeeded) => {
      if (!succeeded) {
        process.exitCode = 1;
      }
    },
    (error: unknown) => {
      if (error instanceof ToolError) {
        console.error(`${name}: ${error.message}`);
      } else {
        console.error(`${name} failed:`, error);
      }
      process.exitCode = 1;
    },
  );
}
