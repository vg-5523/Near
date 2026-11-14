/**
 * Runs one of the gate's Expo commands in the app's folder: `bundle-web` bundles
 * the app for the web into the git-ignored `dist`, and `check-deps` runs Expo's
 * own dependency check.
 *
 * Expo's command line is run as `node` with its own entry file, never through
 * `npx`. `EXPO_NO_TYPESCRIPT_SETUP` is set because the project's rule sets it on
 * every Expo command, so that none of them rewrites a tsconfig or writes a type
 * file. `EXPO_OFFLINE` keeps it off the network and `EXPO_NO_TELEMETRY` stops
 * its reporting. The dependency check also runs with `CI`, so it never prompts;
 * the export does not need it.
 *
 * Exits with the command's own exit code.
 */

import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP_FOLDER = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXPO_CLI = createRequire(import.meta.url).resolve("expo/bin/cli");

interface ExpoCommand {
  readonly args: readonly string[];
  readonly env: Readonly<Record<string, string>>;
}

const COMMANDS: Readonly<Record<string, ExpoCommand>> = {
  "bundle-web": {
    args: ["export", "--platform", "web", "--output-dir", "dist"],
    env: {},
  },
  "check-deps": { args: ["install", "--check"], env: { CI: "1" } },
};

const name = process.argv[2] ?? "";
const command =
  process.argv.length === 3 && Object.hasOwn(COMMANDS, name)
    ? COMMANDS[name]
    : undefined;
if (command === undefined) {
  process.stderr.write(
    `Usage: node scripts/expo.ts ${Object.keys(COMMANDS).join("|")}\n`,
  );
  process.exit(2);
}

const result = spawnSync(process.execPath, [EXPO_CLI, ...command.args], {
  cwd: APP_FOLDER,
  stdio: "inherit",
  env: {
    ...process.env,
    EXPO_NO_TYPESCRIPT_SETUP: "1",
    EXPO_OFFLINE: "1",
    EXPO_NO_TELEMETRY: "1",
    ...command.env,
  },
});
process.exit(result.status ?? 1);
