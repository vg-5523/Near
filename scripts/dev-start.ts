/**
 * `npm run dev:start [-- <names>]`: starts this worktree's dev services on its
 * slot ports, records the id of each process it starts, and waits for each to
 * prove it is up and is this worktree's.
 *
 * With no names it starts the services marked as started by default. It
 * claims the slot first, so `.env` and the slot store cannot disagree.
 *
 * Delegates: the slot, to `lib/slots.ts`; the services, to `dev-services.ts`;
 * the start, to `lib/dev.ts`.
 */

import { devServices } from "./dev-services.ts";
import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { realSystem, startServices } from "./lib/dev.ts";
import { requireWindows } from "./lib/processes.ts";
import { claimWorktreeSlot } from "./lib/slots.ts";

void runTool("dev:start", async () => {
  requireWindows("npm run dev:start");
  const { env } = claimWorktreeSlot(WORKTREE_ROOT);
  console.log(`slot ${String(env.SLOT)}`);
  return startServices(
    {
      root: WORKTREE_ROOT,
      services: devServices(WORKTREE_ROOT),
      slot: env,
      names: process.argv.slice(2),
    },
    realSystem(),
  );
});
