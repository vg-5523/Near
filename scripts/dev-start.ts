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
 * `--emulator <serial>` checks the `adb` server, the emulator and Expo Go
 * before starting anything, then opens the app in Expo Go on that emulator.
 *
 * Wiring only: every decision made before a start is `lib/startPlan.ts`'s.
 *
 * Delegates: the options, to `lib/startArgs.ts`; the decisions, to
 * `lib/startPlan.ts`; the slot, to `lib/slots.ts`; the services, to
 * `dev-services.ts`; the start, to `lib/dev.ts`; the emulator, to
 * `lib/emulator.ts`; the guide, to `lib/phoneGuide.ts`.
 */

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { dirname, join } from "node:path";
import { devServices } from "./dev-services.ts";
import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { manifestAccount, realSystem, startServices } from "./lib/dev.ts";
import { askAdbServer, prepareEmulator, realAdb } from "./lib/emulator.ts";
import { currentBranch, displayPath } from "./lib/git.ts";
import { openRecorded, realSessionDeps } from "./lib/emulatorSession.ts";
import { phoneGuidePath } from "./lib/paths.ts";
import { expoGoUrl, phoneGuide, qrLines } from "./lib/phoneGuide.ts";
import { requireWindows } from "./lib/processes.ts";
import { adapterLabel, readAdapterDescriptions } from "./lib/reach.ts";
import { claimWorktreeSlot } from "./lib/slots.ts";
import { parseStartArgs } from "./lib/startArgs.ts";
import { planStart } from "./lib/startPlan.ts";

void runTool("dev:start", async () => {
  requireWindows("npm run dev:start");
  const services = devServices(WORKTREE_ROOT);
  const plan = await planStart(
    parseStartArgs(process.argv.slice(2), process.env),
    {
      services,
      interfaces: () => networkInterfaces(),
      descriptions: readAdapterDescriptions,
      prepareEmulator: (serial, expoGoApk) =>
        prepareEmulator({
          serial,
          expoGoApk,
          env: process.env,
          exists: existsSync,
          adbAt: realAdb,
          askServer: (endpoint) => askAdbServer(endpoint),
        }),
    },
  );
  const { reach } = plan;
  const { env } = claimWorktreeSlot(WORKTREE_ROOT);
  console.log(`slot ${String(env.SLOT)}`);
  if (reach.kind === "network") {
    console.log(
      `serving phones at ${reach.address}, the address of ${adapterLabel(reach.adapter, reach.adapterDescription)}: ${reach.why}`,
    );
  }
  const started = await startServices(
    { root: WORKTREE_ROOT, services, slot: env, reach, names: plan.names },
    realSystem(),
  );
  if (!started) {
    return false;
  }
  if (reach.kind === "network") {
    const path = phoneGuidePath(WORKTREE_ROOT);
    const expoAccount = await manifestAccount(reach.address, env.APP_PORT);
    const guide = phoneGuide({
      expoAccount,
      reach,
      slot: env,
      worktree: displayPath(WORKTREE_ROOT),
      branch: currentBranch(WORKTREE_ROOT),
      qr: qrLines(
        expoGoUrl(reach.address, env),
        join(WORKTREE_ROOT, "apps", "mobile"),
      ),
      logPath: path,
    });
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${guide.join("\n")}\n`);
    console.log(guide.join("\n"));
  }
  const { emulator } = plan;
  if (emulator !== null) {
    const log = (line: string) => {
      console.log(line);
    };
    const url = await openRecorded(
      WORKTREE_ROOT,
      {
        target: emulator,
        appPort: env.APP_PORT,
        serverPort: env.SERVER_PORT,
        expoGoApk: plan.expoGoApk,
        adb: emulator.adb,
        log,
      },
      emulator.adbPath,
      realSessionDeps(process.env, log),
    );
    console.log(
      `${emulator.serial}: asked Expo Go to open ${url}. The app's Debug button opens a screen that should name this worktree and slot ${String(env.SLOT)}.`,
    );
    if (reach.kind === "network") {
      console.log(
        `${emulator.serial}: in phone mode the dev server tells every app, the emulator's too, to load from ${reach.address}; whether an emulator reaches that address has not been seen. Without --phone it loads through 127.0.0.1, which has.`,
      );
    }
  }
  return true;
});
