/**
 * The services `npm run dev:start` and `npm run dev:stop` know: one row each.
 *
 * Each row is everything the dev tools need to start a service on this
 * worktree's slot port and to prove the process answering is the one they
 * started. A service is started as `process.execPath` running its entry file,
 * never through `npm`, `npx` or a `.cmd` wrapper, so the recorded id is the
 * service's own.
 *
 * Extend: add a row to the list `devServices` returns. Nothing else changes.
 */

import { join } from "node:path";
import type { PortKey, SlotEnv } from "./lib/slots.ts";

/**
 * How a started service proves it is up and is this worktree's, checked on
 * `127.0.0.1` at its port:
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
  readonly args: (slot: SlotEnv) => readonly string[];
  /** The working directory it runs in. */
  readonly cwd: string;
  /** The variables it is given on top of the tools' own environment. */
  readonly env: (slot: SlotEnv) => Readonly<Record<string, string>>;
  /** The slot port it listens on. */
  readonly portKey: PortKey;
  readonly proof: Proof;
  /** How long to wait for the proof before stopping it and failing. */
  readonly proofTimeoutMs: number;
  /** Whether `npm run dev:start` with no names starts it. */
  readonly startsByDefault: boolean;
}

/** The services of the worktree at `root`. */
export function devServices(root: string): readonly DevService[] {
  return [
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
    },
  ];
}
