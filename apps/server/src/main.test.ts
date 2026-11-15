/**
 * Tests of where the server listens when started as `main.ts` starts it: on
 * this machine only unless `SERVER_HOST` says every interface. The real
 * server runs in a child process on a port the system picks, and is ended by
 * its own handle.
 */

import { spawn, type ChildProcess } from "node:child_process";
import { connect } from "node:net";
import { networkInterfaces } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const MAIN = join(dirname(fileURLToPath(import.meta.url)), "main.ts");

/** One of this machine's own network addresses, or null when it has none. */
function ownNetworkAddress(): string | null {
  for (const addresses of Object.values(networkInterfaces())) {
    for (const address of addresses ?? []) {
      if (address.family === "IPv4" && !address.internal) {
        return address.address;
      }
    }
  }
  return null;
}

const OWN_ADDRESS = ownNetworkAddress();

if (OWN_ADDRESS === null) {
  console.warn(
    "main.test.ts: this machine has no network address, so where the server listens is not checked",
  );
}

/** How long the server may take to say it is listening. */
const LISTENING_LIMIT_MS = 10_000;

/**
 * Starts the server with `env` on a port the system picks. The log level is
 * the test's own, so a shell's `LOG_LEVEL` cannot hide the `listening` line.
 */
function spawnServer(env: Readonly<Record<string, string>>): ChildProcess {
  return spawn(process.execPath, [MAIN], {
    env: {
      ...process.env,
      SERVER_HOST: "",
      ...env,
      LOG_LEVEL: "info",
      SERVER_PORT: "0",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
}

/**
 * The port the server says it bound, within a time limit; rejects, naming the
 * child's id, when the line does not come or the child exits first. The
 * caller ends the child either way.
 */
function listeningPort(child: ChildProcess): Promise<number> {
  return new Promise((resolve, reject) => {
    let seen = "";
    const timer = setTimeout(() => {
      reject(
        new Error(
          `The server (pid ${String(child.pid)}) did not say it was listening within ${String(LISTENING_LIMIT_MS)} ms: ${seen}`,
        ),
      );
    }, LISTENING_LIMIT_MS);
    child.stdout?.on("data", (chunk: Buffer) => {
      seen += chunk.toString("utf8");
      const match = /"port":(\d+),[^\n]*"msg":"listening"/u.exec(seen);
      if (match?.[1] !== undefined) {
        clearTimeout(timer);
        resolve(Number(match[1]));
      }
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`The server exited with code ${String(code)}: ${seen}`));
    });
  });
}

/** Whether something accepts a connection at `host`:`port`. */
function accepts(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect({ host, port });
    const finish = (accepted: boolean) => {
      socket.destroy();
      resolve(accepted);
    };
    socket.setTimeout(2000, () => {
      finish(false);
    });
    socket.once("connect", () => {
      finish(true);
    });
    socket.once("error", () => {
      finish(false);
    });
  });
}

async function ended(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null) {
    return;
  }
  const exited = new Promise((resolve) => child.once("exit", resolve));
  child.kill();
  await exited;
}

describe.skipIf(OWN_ADDRESS === null)(
  "where main.ts listens (skipped, with a warning, on a machine with no network address)",
  () => {
    const address = OWN_ADDRESS ?? "";

    it("listens on this machine only when SERVER_HOST is unset", async () => {
      const child = spawnServer({});
      try {
        const port = await listeningPort(child);
        expect(await accepts("127.0.0.1", port)).toBe(true);
        expect(await accepts(address, port)).toBe(false);
      } finally {
        await ended(child);
      }
    }, 30_000);

    it("listens on every interface when SERVER_HOST says so", async () => {
      const child = spawnServer({ SERVER_HOST: "0.0.0.0" });
      try {
        const port = await listeningPort(child);
        expect(await accepts(address, port)).toBe(true);
      } finally {
        await ended(child);
      }
    }, 30_000);
  },
);
