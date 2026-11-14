/**
 * Runs one of the gate's Expo commands in the app's folder: `bundle-web` bundles
 * the app for the web into the git-ignored `dist`, and `check-deps` runs Expo's
 * own dependency check.
 *
 * Expo's command line is run as `node` with its own entry file, never through
 * `npx`, with `EXPO_NO_TYPESCRIPT_SETUP` so it rewrites no tsconfig and writes
 * no type file, `EXPO_OFFLINE` so it makes no network request, and
 * `EXPO_NO_TELEMETRY`. The dependency check also runs with `CI`, so it never
 * prompts; the export does not need it.
 *
 * Exits with the command's own exit code.
 */

import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP_FOLDER = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXPO_CLI = createRequire(import.meta.url).resolve("expo/bin/cli");

const COMMANDS = {
  "bundle-web": {
    args: ["export", "--platform", "web", "--output-dir", "dist"],
    env: {},
  },
  "check-deps": { args: ["install", "--check"], env: { CI: "1" } },
} as const;

const name = process.argv[2];
if (
  process.argv.length !== 3 ||
  !(name === "bundle-web" || name === "check-deps")
) {
  process.stderr.write(
    `Usage: node scripts/expo.ts ${Object.keys(COMMANDS).join("|")}\n`,
  );
  process.exit(2);
}

const command = COMMANDS[name];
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
