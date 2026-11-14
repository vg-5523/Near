/**
 * `npm run slot`: claims this worktree's slot and writes its ports into `.env`.
 *
 * Running it again changes nothing: the store already names this worktree.
 *
 * Delegates: the claim and the `.env` keys, to `lib/slots.ts`.
 */

import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { claimWorktreeSlot } from "./lib/slots.ts";

runTool("slot", () => {
  const { env, envChanged } = claimWorktreeSlot(WORKTREE_ROOT);
  console.log(
    `slot ${String(env.SLOT)}: app ${String(env.APP_PORT)}, server ${String(env.SERVER_PORT)}, sandbox ${String(env.SANDBOX_PORT)}`,
  );
  console.log(envChanged ? ".env updated" : ".env already up to date");
  return Promise.resolve(true);
});
