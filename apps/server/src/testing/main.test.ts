/**
 * Starts the real server under Node, as `node apps/server/src/main.ts`, and
 * reads its `listening` line and its `/whoami`.
 *
 * It is the only test that runs the server under Node itself rather than inside
 * the test runner, so it is what catches an import that Node cannot load, such
 * as a relative import without its `.ts`.
 */

import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { WHOAMI_PATH, whoamiSchema } from "@proximity/shared/protocol";

const MAIN = resolve(dirname(fileURLToPath(import.meta.url)), "../main.ts");
const HOSTED_ENV = resolve(dirname(MAIN), "../hosted.env");
const START_WAIT_MS = 15_000;

let child: ChildProcess | null = null;

afterEach(() => {
  // Stops only the process this test started, by the id it holds.
  child?.kill();
  child = null;
});

function waitForListeningPort(server: ChildProcess): Promise<number> {
  return new Promise((resolvePort, reject) => {
    const output: string[] = [];
    const timer = setTimeout(() => {
      reject(
        new Error(
          `The server wrote no "listening" line within ${String(START_WAIT_MS)} ms. Its output:\n${output.join("\n")}`,
        ),
      );
    }, START_WAIT_MS);
    server.on("exit", (code) => {
      clearTimeout(timer);
      reject(
        new Error(
          `The server exited with code ${String(code)} before listening. Its output:\n${output.join("\n")}`,
        ),
      );
    });
    server.stderr?.on("data", (chunk: Buffer) => output.push(chunk.toString()));
    if (server.stdout === null) {
      reject(new Error("The server's output is not piped."));
      return;
    }
    createInterface({ input: server.stdout }).on("line", (line) => {
      output.push(line);
      try {
        const parsed: unknown = JSON.parse(line);
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          "msg" in parsed &&
          parsed.msg === "listening" &&
          "port" in parsed &&
          typeof parsed.port === "number"
        ) {
          clearTimeout(timer);
          resolvePort(parsed.port);
        }
      } catch {
        // A line that is not JSON is kept in `output` for the failure message.
      }
    });
  });
}

describe("the real server under Node", () => {
  it(
    "listens on the port the system picks and answers /whoami for its own process",
    async () => {
      const server = spawn(process.execPath, [MAIN], {
        env: { ...process.env, SERVER_PORT: "0", DEV_SLOT: "7" },
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
      });
      child = server;
      const port = await waitForListeningPort(server);
      expect(port).toBeGreaterThan(0);

      const response = await fetch(
        `http://127.0.0.1:${String(port)}${WHOAMI_PATH}`,
      );
      expect(response.headers.get("access-control-allow-origin")).toBe("*");
      const whoami = whoamiSchema.parse(await response.json());
      expect(whoami.pid).toBe(server.pid);
      expect(whoami.slot).toBe(7);
      expect(whoami.commit).toMatch(/^[0-9a-f]{40}$/u);
      expect(whoami.worktree).not.toBeNull();
      expect(resolve(whoami.worktree ?? "")).toBe(
        resolve(dirname(MAIN), "../../.."),
      );
    },
    START_WAIT_MS + 5_000,
  );

  it(
    "refuses to start without SERVER_PORT or PORT",
    async () => {
      const env = { ...process.env };
      delete env["SERVER_PORT"];
      delete env["PORT"];
      const server = spawn(process.execPath, [MAIN], {
        env,
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
      });
      child = server;
      await expect(waitForListeningPort(server)).rejects.toThrow(
        /exited with code 1[\s\S]*SERVER_PORT, or PORT when SERVER_PORT is absent, must be set/u,
      );
    },
    START_WAIT_MS + 5_000,
  );

  it(
    "starts as the hosted start does, from hosted.env and a host's PORT, and serves the web folder",
    async () => {
      const base = mkdtempSync(join(tmpdir(), "hosted-start-"));
      try {
        writeFileSync(join(base, "index.html"), "made-up hosted page");
        const env = { ...process.env };
        delete env["SERVER_PORT"];
        const server = spawn(
          process.execPath,
          [`--env-file=${HOSTED_ENV}`, MAIN],
          {
            // What the environment sets wins over hosted.env: the port the
            // system picks, this machine only, and a made-up export.
            env: {
              ...env,
              PORT: "0",
              SERVER_HOST: "127.0.0.1",
              WEB_DIR: base,
            },
            stdio: ["ignore", "pipe", "pipe"],
            windowsHide: true,
          },
        );
        child = server;
        const port = await waitForListeningPort(server);
        const page = await fetch(`http://127.0.0.1:${String(port)}/plain`);
        expect(page.status).toBe(200);
        expect(await page.text()).toBe("made-up hosted page");
      } finally {
        child?.kill();
        child = null;
        rmSync(base, { recursive: true, force: true });
      }
    },
    START_WAIT_MS + 5_000,
  );
});

describe("hosted.env", () => {
  it("binds every interface, serves the web export the hosted build writes, and sets the limits on clients", () => {
    const lines = readFileSync(HOSTED_ENV, "utf8")
      .split(/\r?\n/u)
      .filter((line) => line !== "" && !line.startsWith("#"));
    expect(lines).toEqual([
      "SERVER_HOST=0.0.0.0",
      "WEB_DIR=apps/mobile/dist",
      "CLIENT_ADDRESS_HEADER=x-real-ip",
      "MAX_SOCKETS=800",
      "MAX_SOCKETS_PER_ADDRESS=80",
      "MAX_NEW_SOCKETS_PER_ADDRESS_PER_MINUTE=120",
      "MAX_IDS_PER_ADDRESS=400",
      "MAX_IDS=3000",
      "MIN_REPORT_INTERVAL_MS=3000",
      "MAX_FILE_REQUESTS_PER_ADDRESS_PER_MINUTE=600",
    ]);
  });
});
