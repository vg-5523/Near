/**
 * The sandbox page's Vite configuration.
 *
 * The dev and preview servers listen only on the port in `SANDBOX_PORT`, the
 * worktree's slot port, and exit if it is taken. They refuse to start when the
 * variable is unset, is anything but decimal digits, is outside 1 to 65535, or is
 * 8780: a default or a free port could answer for another worktree's sandbox, and
 * 8780 belongs to another project (`docs/PARALLEL.md`). A production build needs
 * no port.
 */

import { defineConfig } from "vite";

const MAX_PORT = 65_535;
const RESERVED_PORT = 8780;

function sandboxPort(): number {
  const raw = process.env["SANDBOX_PORT"];
  const port = Number(raw);
  if (
    raw === undefined ||
    !/^[0-9]+$/u.test(raw) ||
    port < 1 ||
    port > MAX_PORT
  ) {
    throw new Error(
      `SANDBOX_PORT must be set to this worktree's sandbox port, digits only, from 1 to ${String(MAX_PORT)} (got ${JSON.stringify(raw ?? null)}). The sandbox never picks a port of its own.`,
    );
  }
  if (port === RESERVED_PORT) {
    throw new Error(
      `SANDBOX_PORT is ${String(RESERVED_PORT)}, which another of the owner's projects needs (docs/PARALLEL.md). Use this worktree's slot port.`,
    );
  }
  return port;
}

export default defineConfig(({ command }) => {
  if (command === "build") {
    return {};
  }
  const port = sandboxPort();
  return {
    server: { port, strictPort: true },
    preview: { port, strictPort: true },
  };
});
