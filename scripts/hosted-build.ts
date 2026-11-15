/**
 * Builds the app's web export for the hosted server: `npm run build:hosted`,
 * which the host runs after `npm ci --include=dev` (`railway.json`,
 * `docs/DEPLOY.md`).
 *
 * It runs the gate's own export (`apps/mobile/scripts/expo.ts bundle-web`,
 * into `apps/mobile/dist`) with `EXPO_PUBLIC_SERVER_URL` set to the address
 * `hostedServerUrl` gives, so the page talks to the server that serves it.
 * It needs no shell: the address is worked out here, not by the command line.
 *
 * Exits with the export's own exit code, or 1 when no address can be worked out.
 */

import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { HostedBuildError, hostedServerUrl } from "./lib/hostedBuild.ts";

const EXPO_SCRIPT = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../apps/mobile/scripts/expo.ts",
);

let serverUrl: string;
try {
  serverUrl = hostedServerUrl(process.env);
} catch (error: unknown) {
  if (!(error instanceof HostedBuildError)) {
    throw error;
  }
  console.error(`build:hosted: ${error.message}`);
  process.exit(1);
}

console.log(`build:hosted: the web export will talk to ${serverUrl}`);
const result = spawnSync(process.execPath, [EXPO_SCRIPT, "bundle-web"], {
  stdio: "inherit",
  env: { ...process.env, EXPO_PUBLIC_SERVER_URL: serverUrl },
});
process.exit(result.status ?? 1);
