/**
 * `npm run setup`: makes this worktree ready to work in. It installs packages
 * with `npm ci` when the lockfile changed, makes `.env` from `.env.example`
 * when it is absent, and claims the slot.
 *
 * It runs before `node_modules` exists, so it and everything it imports use
 * Node's built-ins only. Running it again does nothing.
 *
 * Delegates: the steps, to `lib/setup.ts`.
 */

import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { REAL_SETUP_STEPS, runSetup } from "./lib/setup.ts";

void runTool("setup", async () => {
  await runSetup(WORKTREE_ROOT, REAL_SETUP_STEPS);
  console.log("setup: done");
  return true;
});
