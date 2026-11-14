/**
 * The sandbox page's Vite configuration.
 *
 * The dev and preview servers listen only on the port in `SANDBOX_PORT`, the
 * worktree's slot port, and exit if it is taken. With the variable unset or not a
 * whole number they refuse to start: a default or a free port could answer for
 * another worktree's sandbox (`docs/PARALLEL.md`). A production build needs no port.
 */

import { defineConfig } from "vite";

function sandboxPort(): number {
  const raw = process.env["SANDBOX_PORT"];
  const port = Number(raw);
  if (
    raw === undefined ||
    raw.trim() === "" ||
    !Number.isInteger(port) ||
    port <= 0
  ) {
    throw new Error(
      `SANDBOX_PORT must be set to this worktree's sandbox port, a whole number (got ${JSON.stringify(raw ?? null)}). The sandbox never picks a port of its own.`,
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
