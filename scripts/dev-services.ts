/**
 * The services `npm run dev:start` and `npm run dev:stop` know: one row each.
 *
 * Each row is everything the dev tools need to start a service on this
 * worktree's slot port and to prove the process answering is the one they
 * started. A service is started as `process.execPath` running its entry file,
 * never through `npm`, `npx` or a `.cmd` wrapper, so the recorded id is the
 * service's own.
 *
 * The `app` row never sets `CI`, which would turn the dev server's reloading
 * off; it sets `EXPO_NO_TYPESCRIPT_SETUP` so Expo writes no tsconfig or type
 * file, and keeps Expo's reporting off.
 *
 * Served to this machine only, the app's dev server is given `--localhost`,
 * which is what binds it to `127.0.0.1`; without it Expo binds every
 * interface. Served to the network, it is given `--lan`, and
 * `REACT_NATIVE_PACKAGER_HOSTNAME` names the chosen address. The manifest's
 * `hostUri`, where the app on a phone finds its server, is taken from a
 * request's `Forwarded` or `X-Forwarded-Host` header first, then from
 * `EXPO_PACKAGER_PROXY_URL`, then from that variable, then from the host the
 * request came in on. Both variables are always set, empty when unused, so a
 * value in the shell cannot change what the manifest announces. The server
 * is given `SERVER_HOST` the same way. It is given `VOICE_NOTES`, `SHOUTS`
 * and `LIGHT_UP` on: a checkout's own server takes voice notes and shouts and
 * lets a room light up, and a published one does none of it.
 *
 * Expo runs online in phone mode only, and offline (`EXPO_OFFLINE`) in every
 * other start. Offline, Expo does not read the account signed in on this
 * machine, and the manifest carries no `username`, which Expo Go on an iPhone
 * checks against its own account. The variable is always set, to `0` in phone
 * mode, so a shell's value cannot decide it. `EXPO_TOKEN` is always emptied:
 * online, Expo uses the account signed in on this machine with `expo login`,
 * never a token a shell happens to carry. Expo's own dependency check stays
 * off in every start: the gate runs it, offline.
 *
 * Extend: add a row to the list `devServices` returns. Nothing else changes.
 */

import { createRequire } from "node:module";
import { join } from "node:path";
import { currentBranch, displayPath } from "./lib/git.ts";
import type { Reach } from "./lib/reach.ts";
import type { PortKey, SlotEnv } from "./lib/slots.ts";

/**
 * How long the app's dev server may take to answer `/status`. Measured: a first
 * start of Expo here answered in about 12 s, and a start under load can take
 * several times that; Metro builds nothing before it answers.
 */
const APP_PROOF_TIMEOUT_MS = 90_000;

/** How long the server may take to answer `/whoami`; it starts in a second or two. */
const SERVER_PROOF_TIMEOUT_MS = 30_000;

/**
 * How a started service proves it is up and is this worktree's, checked at its
 * port on `127.0.0.1`, or on the network address when it is served there:
 *
 * - `whoami`: `GET /whoami` answers JSON whose `pid` is the recorded id.
 * - `header`: `GET <path>` answers with the response header `header` equal to
 *   `value`. The header is percent-decoded before the comparison (the Expo
 *   dev server percent-encodes the paths it puts in headers); `value` is
 *   compared as written.
 * - `answers`: the recorded process is alive and the port accepts a connection.
 *   It is the weaker proof: it does not show the answer came from that process.
 */
export type Proof =
  | { readonly kind: "whoami" }
  | {
      readonly kind: "header";
      readonly path: string;
      readonly header: string;
      readonly value: string;
    }
  | { readonly kind: "answers" };

/** One service the dev tools start and stop. */
export interface DevService {
  /** The name given to `dev:start` and `dev:stop`, and in the records. */
  readonly name: string;
  /** The JavaScript or TypeScript file run with `process.execPath`. */
  readonly entry: string;
  /** Its arguments, which may name the slot's ports. */
  readonly args: (slot: SlotEnv, reach: Reach) => readonly string[];
  /** The working directory it runs in. */
  readonly cwd: string;
  /** The variables it is given on top of the tools' own environment. */
  readonly env: (
    slot: SlotEnv,
    reach: Reach,
  ) => Readonly<Record<string, string>>;
  /** The slot port it listens on. */
  readonly portKey: PortKey;
  readonly proof: Proof;
  /** How long to wait for the proof before stopping it and failing. */
  readonly proofTimeoutMs: number;
  /** Whether `npm run dev:start` with no names starts it. */
  readonly startsByDefault: boolean;
  /** Whether it can be served to the network, for phones. */
  readonly servesPhones: boolean;
  /**
   * Whether it serves an Expo manifest, whose announced host must be the one
   * it was asked for.
   */
  readonly announcesHost: boolean;
}

/** The services of the worktree at `root`. */
export function devServices(root: string): readonly DevService[] {
  const appFolder = join(root, "apps", "mobile");
  return [
    {
      name: "server",
      entry: join(root, "apps", "server", "src", "main.ts"),
      args: () => [],
      cwd: root,
      env: (slot, reach) => ({
        SERVER_PORT: String(slot.SERVER_PORT),
        SERVER_HOST: reach.kind === "machine" ? "127.0.0.1" : "0.0.0.0",
        DEV_SLOT: String(slot.SLOT),
        VOICE_NOTES: "on",
        SHOUTS: "on",
        LIGHT_UP: "on",
      }),
      portKey: "SERVER_PORT",
      proof: { kind: "whoami" },
      proofTimeoutMs: SERVER_PROOF_TIMEOUT_MS,
      startsByDefault: true,
      servesPhones: true,
      announcesHost: false,
    },
    {
      name: "app",
      entry: createRequire(join(appFolder, "package.json")).resolve(
        "expo/bin/cli",
      ),
      args: (slot, reach) => [
        "start",
        "--port",
        String(slot.APP_PORT),
        reach.kind === "machine" ? "--localhost" : "--lan",
      ],
      cwd: appFolder,
      env: (slot, reach) => ({
        REACT_NATIVE_PACKAGER_HOSTNAME:
          reach.kind === "network" ? reach.address : "",
        EXPO_PACKAGER_PROXY_URL: "",
        EXPO_PUBLIC_SERVER_PORT: String(slot.SERVER_PORT),
        EXPO_PUBLIC_DEV_WORKTREE: displayPath(root),
        EXPO_PUBLIC_DEV_SLOT: String(slot.SLOT),
        EXPO_PUBLIC_DEV_BRANCH: currentBranch(root),
        EXPO_NO_TYPESCRIPT_SETUP: "1",
        EXPO_NO_TELEMETRY: "1",
        EXPO_OFFLINE: reach.kind === "network" ? "0" : "1",
        EXPO_NO_DEPENDENCY_VALIDATION: "1",
        EXPO_TOKEN: "",
      }),
      portKey: "APP_PORT",
      // The dev server names its project folder, with backslashes on Windows.
      proof: {
        kind: "header",
        path: "/status",
        header: "X-React-Native-Project-Root",
        value: appFolder,
      },
      proofTimeoutMs: APP_PROOF_TIMEOUT_MS,
      startsByDefault: true,
      servesPhones: true,
      announcesHost: true,
    },
    {
      name: "sandbox",
      entry: join(root, "node_modules", "vite", "bin", "vite.js"),
      args: () => ["--host", "127.0.0.1"],
      cwd: join(root, "apps", "sandbox"),
      env: (slot) => ({ SANDBOX_PORT: String(slot.SANDBOX_PORT) }),
      portKey: "SANDBOX_PORT",
      proof: { kind: "answers" },
      proofTimeoutMs: 30_000,
      startsByDefault: false,
      servesPhones: false,
      announcesHost: false,
    },
  ];
}
