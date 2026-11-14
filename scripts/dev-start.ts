/**
 * `npm run dev:start [-- <options>] [<names>]`: starts this worktree's dev
 * services on its slot ports, records the id of each process it starts, and
 * waits for each to prove it is up and is this worktree's.
 *
 * With no names it starts the services marked as started by default. It
 * claims the slot first, so `.env` and the slot store cannot disagree.
 *
 * Without options the services serve this machine only. `--phone` serves the
 * server and the app's dev server to the network, at an address chosen by the
 * rule in `lib/reach.ts` or given with `--address <ip>`, proves them there, and
 * prints and writes to `.dev/logs/phone.log` what a person does next.
 * `--emulator <serial>` checks the SDK and the emulator before starting
 * anything, then opens the app in Expo Go on that emulator.
 *
 * Delegates: the options, to `lib/startArgs.ts`; the address, to
 * `lib/reach.ts`; the slot, to `lib/slots.ts`; the services, to
 * `dev-services.ts`; the start, to `lib/dev.ts`; the emulator, to
 * `lib/emulator.ts`; the guide, to `lib/phoneGuide.ts`.
 */

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { dirname, join } from "node:path";
import { devServices } from "./dev-services.ts";
import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { realSystem, startServices } from "./lib/dev.ts";
import {
  checkEmulator,
  findAdb,
  openOnEmulator,
  realAdb,
} from "./lib/emulator.ts";
import { displayPath, gitResult, ToolError } from "./lib/git.ts";
import { phoneGuidePath } from "./lib/paths.ts";
import { expoGoUrl, phoneGuide, qrLines } from "./lib/phoneGuide.ts";
import { requireWindows } from "./lib/processes.ts";
import { chooseNetworkReach, MACHINE_REACH } from "./lib/reach.ts";
import { claimWorktreeSlot } from "./lib/slots.ts";
import { parseStartArgs } from "./lib/startArgs.ts";

void runTool("dev:start", async () => {
  requireWindows("npm run dev:start");
  const args = parseStartArgs(process.argv.slice(2), process.env);
  const reach = args.phone
    ? chooseNetworkReach(args.address, networkInterfaces())
    : MACHINE_REACH;
  const adb = args.emulator === null ? null : realAdb(findAdb(process.env));
  if (adb !== null && args.emulator !== null) {
    checkEmulator(args.emulator, adb);
    if (args.expoGoApk !== null && !existsSync(args.expoGoApk)) {
      throw new ToolError(
        `There is no file at ${args.expoGoApk}. Nothing was started.`,
      );
    }
  }
  const { env } = claimWorktreeSlot(WORKTREE_ROOT);
  console.log(`slot ${String(env.SLOT)}`);
  if (reach.kind === "network") {
    console.log(
      `serving phones at ${reach.address} (${reach.adapter}): ${reach.why}`,
    );
  }
  const system = realSystem();
  const started = await startServices(
    {
      root: WORKTREE_ROOT,
      services: devServices(WORKTREE_ROOT),
      slot: env,
      reach,
      names: args.names,
    },
    system,
  );
  if (!started) {
    return false;
  }
  if (reach.kind === "network") {
    const head = gitResult(WORKTREE_ROOT, [
      "symbolic-ref",
      "--quiet",
      "--short",
      "HEAD",
    ]);
    const guide = phoneGuide({
      reach,
      slot: env,
      worktree: displayPath(WORKTREE_ROOT),
      branch: head.status === 0 ? head.stdout.trim() : "",
      qr: qrLines(
        expoGoUrl(reach.address, env),
        join(WORKTREE_ROOT, "apps", "mobile"),
      ),
    });
    const path = phoneGuidePath(WORKTREE_ROOT);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${guide.join("\n")}\n`);
    console.log(guide.join("\n"));
    console.log(`(also written to ${path})`);
  }
  if (adb !== null && args.emulator !== null) {
    const url = openOnEmulator({
      serial: args.emulator,
      appPort: env.APP_PORT,
      serverPort: env.SERVER_PORT,
      expoGoApk: args.expoGoApk,
      adb,
      log: (line) => {
        console.log(line);
      },
    });
    console.log(
      `${args.emulator}: asked Expo Go to open ${url}. The app's debug screen on the emulator should name this worktree and slot ${String(env.SLOT)}.`,
    );
    if (reach.kind === "network") {
      console.log(
        `${args.emulator}: in phone mode the dev server tells every app, the emulator's too, to load from ${reach.address}; whether an emulator reaches that address has not been seen. Without --phone it loads through 127.0.0.1, which has.`,
      );
    }
  }
  return true;
});
