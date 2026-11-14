/**
 * Tests of the dev services table: what each row gives its service, against
 * the facts the server and the app's dev server were measured to need.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { devServices, type DevService } from "./dev-services.ts";
import { WORKTREE_ROOT } from "./lib/cli.ts";
import { slotEnv } from "./lib/slots.ts";

const slot = slotEnv(7);

function row(name: string): DevService {
  const found = devServices(WORKTREE_ROOT).find((s) => s.name === name);
  if (found === undefined) {
    throw new Error(`There is no ${name} row.`);
  }
  return found;
}

describe("the dev services table", () => {
  it("starts the server and the app by default, and the sandbox only by name", () => {
    expect(
      devServices(WORKTREE_ROOT)
        .filter((s) => s.startsByDefault)
        .map((s) => s.name),
    ).toEqual(["server", "app"]);
  });

  it("runs the server's own entry on the slot's server port, with DEV_SLOT", () => {
    const server = row("server");
    expect(existsSync(server.entry)).toBe(true);
    expect(server.portKey).toBe("SERVER_PORT");
    expect(server.env(slot)).toEqual({ SERVER_PORT: "3107", DEV_SLOT: "7" });
    expect(server.proof).toEqual({ kind: "whoami" });
  });

  it("runs Expo's own entry on the slot's app port, never with CI", () => {
    const app = row("app");
    expect(existsSync(app.entry)).toBe(true);
    expect(app.args(slot)).toEqual(["start", "--port", "8107"]);
    expect(app.cwd).toBe(join(WORKTREE_ROOT, "apps", "mobile"));
    const env = app.env(slot);
    expect(env).toMatchObject({
      EXPO_PUBLIC_SERVER_PORT: "3107",
      EXPO_PUBLIC_DEV_SLOT: "7",
      EXPO_NO_TYPESCRIPT_SETUP: "1",
      EXPO_NO_TELEMETRY: "1",
      EXPO_OFFLINE: "1",
    });
    expect(Object.keys(env)).not.toContain("CI");
    expect(env["EXPO_PUBLIC_DEV_WORKTREE"]).not.toBe("");
    expect(app.proof).toEqual({
      kind: "header",
      path: "/status",
      header: "X-React-Native-Project-Root",
      value: join(WORKTREE_ROOT, "apps", "mobile"),
    });
  });
});
