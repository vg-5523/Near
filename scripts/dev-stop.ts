/**
 * `npm run dev:stop [-- <names>]`: stops the dev services this worktree's
 * `dev:start` recorded, all of them or those named, and nothing else.
 *
 * `npm run dev:stop -- --forget <name>` drops a service's record without
 * stopping anything, for a process a person has dealt with by hand;
 * `--forget emulators` drops the record of reverse rules set on emulators,
 * for rules a person knows are gone. Written without the `--`, `--forget` is
 * npm's to read: an npm that takes it as its own setting leaves only the name,
 * which would read as "stop this service", so a run that shows npm took it is
 * refused.
 *
 * Before the app or the server stops, it removes the reverse rules
 * `dev:start -- --emulator` set for this slot (`lib/emulatorSession.ts`),
 * since Expo Go retrying through rules to closed ports keeps the `adb` server
 * busy. The services stop whether or not that removal succeeds.
 *
 * Delegates: the removal, to `lib/emulatorSession.ts`; the stop, to
 * `lib/dev.ts`.
 */

import { devServices } from "./dev-services.ts";
import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { forgetService, realSystem, stopServices } from "./lib/dev.ts";
import {
  closeEmulatorSessions,
  forgetEmulatorSessions,
  realSessionDeps,
  stopWithEmulators,
} from "./lib/emulatorSession.ts";
import { ToolError } from "./lib/git.ts";
import { requireWindows } from "./lib/processes.ts";

void runTool("dev:stop", async () => {
  if (process.env["npm_config_forget"] !== undefined) {
    throw new ToolError(
      "npm read --forget as its own setting, so it is not known what was meant. Nothing was stopped. Write: npm run dev:stop -- --forget <name>",
    );
  }
  const log = (line: string) => {
    console.log(line);
  };
  const args = process.argv.slice(2);
  if (args[0] === "--forget") {
    const name = args[1];
    if (name === undefined || args.length !== 2) {
      throw new ToolError(
        "Usage: npm run dev:stop -- --forget <name|emulators>",
      );
    }
    if (name === "emulators") {
      forgetEmulatorSessions(WORKTREE_ROOT, log);
    } else {
      forgetService(WORKTREE_ROOT, name, log);
    }
    return true;
  }
  requireWindows("npm run dev:stop");
  return stopWithEmulators(
    args,
    () =>
      closeEmulatorSessions(WORKTREE_ROOT, realSessionDeps(process.env, log)),
    () =>
      stopServices(
        WORKTREE_ROOT,
        devServices(WORKTREE_ROOT),
        args,
        realSystem(),
      ),
    log,
  );
});
