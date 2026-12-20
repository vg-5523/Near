/**
 * Tests of the dev services table: what each row gives its service, against
 * the facts the server and the app's dev server were measured to need.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { devServices, type DevService } from "./dev-services.ts";
import { WORKTREE_ROOT } from "./lib/cli.ts";
import { MACHINE_REACH, type NetworkReach } from "./lib/reach.ts";
import { slotEnv } from "./lib/slots.ts";

const slot = slotEnv(7);
const network: NetworkReach = {
  kind: "network",
  address: "192.168.1.50",
  adapter: "Wi-Fi",
  adapterDescription: null,
  why: "given with --address",
};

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
    expect(server.env(slot, MACHINE_REACH)).toEqual({
      SERVER_PORT: "3107",
      SERVER_HOST: "127.0.0.1",
      DEV_SLOT: "7",
      VOICE_NOTES: "on",
      SHOUTS: "on",
      LIGHT_UP: "on",
    });
    expect(server.proof).toEqual({ kind: "whoami" });
  });

  it("runs Expo's own entry on the slot's app port, never with CI", () => {
    const app = row("app");
    expect(existsSync(app.entry)).toBe(true);
    expect(app.args(slot, MACHINE_REACH)).toEqual([
      "start",
      "--port",
      "8107",
      "--localhost",
    ]);
    expect(app.cwd).toBe(join(WORKTREE_ROOT, "apps", "mobile"));
    const env = app.env(slot, MACHINE_REACH);
    expect(env).toMatchObject({
      EXPO_PUBLIC_SERVER_PORT: "3107",
      EXPO_PUBLIC_DEV_SLOT: "7",
      EXPO_NO_TYPESCRIPT_SETUP: "1",
      EXPO_NO_TELEMETRY: "1",
      EXPO_OFFLINE: "1",
    });
    expect(Object.keys(env)).not.toContain("CI");
    // Empty, so a value in the shell cannot change what the manifest announces.
    expect(env["REACT_NATIVE_PACKAGER_HOSTNAME"]).toBe("");
    expect(env["EXPO_PACKAGER_PROXY_URL"]).toBe("");
    expect(env["EXPO_PUBLIC_DEV_WORKTREE"]).not.toBe("");
    expect(app.proof).toEqual({
      kind: "header",
      path: "/status",
      header: "X-React-Native-Project-Root",
      value: join(WORKTREE_ROOT, "apps", "mobile"),
    });
  });

  it("serves the server and the app to the network at the chosen address, and the sandbox never", () => {
    expect(row("server").env(slot, network)).toMatchObject({
      SERVER_HOST: "0.0.0.0",
    });
    const app = row("app");
    expect(app.args(slot, network)).toEqual([
      "start",
      "--port",
      "8107",
      "--lan",
    ]);
    expect(app.env(slot, network)).toMatchObject({
      REACT_NATIVE_PACKAGER_HOSTNAME: "192.168.1.50",
      EXPO_PACKAGER_PROXY_URL: "",
      EXPO_PUBLIC_SERVER_PORT: "3107",
    });
    expect(
      devServices(WORKTREE_ROOT)
        .filter((s) => s.servesPhones)
        .map((s) => s.name),
    ).toEqual(["server", "app"]);
  });

  it("keeps Expo offline in every start but phone mode, and never checks dependencies online", () => {
    const app = row("app");
    expect(app.env(slot, MACHINE_REACH)["EXPO_OFFLINE"]).toBe("1");
    // Set, not left out, so a shell's EXPO_OFFLINE=1 cannot keep phone mode offline.
    expect(app.env(slot, network)["EXPO_OFFLINE"]).toBe("0");
    for (const reach of [MACHINE_REACH, network]) {
      expect(app.env(slot, reach)["EXPO_NO_DEPENDENCY_VALIDATION"]).toBe("1");
    }
  });

  it("never hands Expo a token from the shell: online, it uses the account signed in on this machine", () => {
    const app = row("app");
    for (const reach of [MACHINE_REACH, network]) {
      expect(app.env(slot, reach)["EXPO_TOKEN"]).toBe("");
    }
  });
});
