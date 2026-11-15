/**
 * Tests of what `npm run dev:start` decides before it starts anything: the
 * services against the mode, the address, and the emulator, in that order.
 */

import { describe, expect, it } from "vitest";
import { devServices } from "../dev-services.ts";
import { WORKTREE_ROOT } from "./cli.ts";
import type { PreparedEmulator } from "./emulator.ts";
import { ToolError } from "./git.ts";
import type { Interfaces } from "./reach.ts";
import { parseStartArgs } from "./startArgs.ts";
import { planStart, type StartPlanDeps } from "./startPlan.ts";

const ETHERNET: Interfaces = {
  Ethernet: [
    {
      address: "192.168.1.87",
      family: "IPv4",
      internal: false,
      netmask: "255.255.255.0",
      mac: "00:00:00:00:00:00",
      cidr: null,
    },
  ],
};

const EMULATOR: PreparedEmulator = {
  serial: "emulator-5554",
  hasExpoGo: true,
  adb: () => ({ status: 0, stdout: "", stderr: "" }),
  adbPath: "C:\\Sdk\\platform-tools\\adb.exe",
};

function deps(
  overrides: Partial<StartPlanDeps> = {},
): StartPlanDeps & { readonly asked: string[] } {
  const asked: string[] = [];
  return {
    services: devServices(WORKTREE_ROOT),
    interfaces: () => {
      asked.push("interfaces");
      return ETHERNET;
    },
    descriptions: () => {
      asked.push("descriptions");
      return new Map([["Ethernet", "Realtek PCIe 2.5GbE Family Controller"]]);
    },
    prepareEmulator: (serial) => {
      asked.push(`emulator ${serial}`);
      return Promise.resolve(EMULATOR);
    },
    ...overrides,
    asked,
  };
}

function plan(argv: readonly string[], using = deps()) {
  return planStart(parseStartArgs(argv, {}), using);
}

describe("what dev:start decides before it starts anything", () => {
  it("serves this machine only and touches nothing else when asked for nothing", async () => {
    const using = deps();
    const result = await plan([], using);
    expect(result.reach).toEqual({ kind: "machine" });
    expect(result.emulator).toBeNull();
    expect(using.asked).toEqual([]);
  });

  it("refuses phone mode without both the app and the server, before choosing an address", async () => {
    for (const names of [["server"], ["app"], ["sandbox"]]) {
      const using = deps();
      await expect(plan(["--phone", ...names], using)).rejects.toThrow(
        /Phone mode serves the app and the server together; asked for .*, without (the app|the server|the app and the server)\. Name both, or no service\. Nothing was started\./u,
      );
      expect(using.asked).toEqual([]);
    }
  });

  it("refuses an emulator without both the app and the server, before asking adb anything", async () => {
    for (const [names, missing] of [
      [["server"], "the app"],
      [["app"], "the server"],
    ] as const) {
      const using = deps();
      await expect(
        plan(["--emulator", "emulator-5554", ...names], using),
      ).rejects.toThrow(
        new RegExp(
          `--emulator opens the app, which reaches its server through a reverse rule, so it needs the app and the server together; asked for ${names.join(", ")}, without ${missing}\\. Name both, or no service\\. Nothing was started\\.`,
          "u",
        ),
      );
      expect(using.asked).toEqual([]);
    }
  });

  it("chooses the address with the adapters' descriptions", async () => {
    const using = deps();
    const result = await plan(["--phone"], using);
    expect(result.reach).toMatchObject({
      kind: "network",
      address: "192.168.1.87",
      adapterDescription: "Realtek PCIe 2.5GbE Family Controller",
    });
    expect(using.asked).toEqual(["interfaces", "descriptions"]);
  });

  it("refuses an address it cannot choose before asking adb anything", async () => {
    const using = deps({ interfaces: () => ({}) });
    await expect(
      plan(["--phone", "--emulator", "emulator-5554"], using),
    ).rejects.toThrow(ToolError);
    expect(using.asked).not.toContain("emulator emulator-5554");
  });

  it("prepares the emulator last, with the APK given", async () => {
    const seen: (string | null)[] = [];
    const using = deps({
      prepareEmulator: (serial, apk) => {
        seen.push(serial, apk);
        return Promise.resolve(EMULATOR);
      },
    });
    const result = await plan(
      [
        "--emulator",
        "emulator-5554",
        "--expo-go-apk",
        "go.apk",
        "app",
        "server",
      ],
      using,
    );
    expect(seen).toEqual(["emulator-5554", "go.apk"]);
    expect(result.emulator).toBe(EMULATOR);
    expect(result.names).toEqual(["app", "server"]);
  });
});
