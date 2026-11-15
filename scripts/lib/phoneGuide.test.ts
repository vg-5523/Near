/**
 * Tests of the guide phone mode prints: its addresses, what it says the check
 * does not prove, what an iPhone should expect, and the QR code.
 */

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { WORKTREE_ROOT } from "./cli.ts";
import { drawQr, phoneGuide, qrLines, type GuideInput } from "./phoneGuide.ts";
import { slotEnv } from "./slots.ts";

const reach = {
  kind: "network",
  address: "192.168.1.87",
  adapter: "Ethernet",
  adapterDescription: "Realtek PCIe 2.5GbE Family Controller",
  why: "given with --address",
} as const;

function guide(overrides: Partial<GuideInput> = {}): string {
  return phoneGuide({
    reach,
    slot: slotEnv(1),
    worktree: "C:/work/tree",
    branch: "t3/x",
    qr: null,
    logPath: "C:\\work\\tree\\.dev\\logs\\phone.log",
    expoAccount: "team-account",
    ...overrides,
  }).join("\n");
}

describe("the phone guide", () => {
  it("names the slot's addresses at the chosen address, its adapter's device, and what was not proven", () => {
    const text = guide();
    expect(text).toContain("exp://192.168.1.87:8101");
    expect(text).toContain("http://192.168.1.87:8101");
    expect(text).toContain("http://192.168.1.87:3101/whoami");
    expect(text).toContain(
      'the address of "Ethernet", Realtek PCIe 2.5GbE Family Controller (given with --address)',
    );
    expect(text).toMatch(/does not prove a phone can reach them/u);
    expect(text).toMatch(
      /Windows may show a "Windows Security" window[\s\S]*allowing it needs an administrator\. Nobody has seen it here\./u,
    );
    expect(text).toMatch(/Nothing here changes the firewall/u);
    expect(text).toMatch(/worktree C:\/work\/tree, slot 1, branch t3\/x/u);
    expect(text).toMatch(/No QR code/u);
  });

  it("says where the code and these lines are kept, for a person who did not run the command", () => {
    expect(guide()).toContain(
      "These lines and the code are also in C:\\work\\tree\\.dev\\logs\\phone.log",
    );
  });

  it("names the Expo account the app announces, which every iPhone's Expo Go must be signed in to", () => {
    expect(guide()).toMatch(
      /Expo is online, with the Expo account team-account signed in on this machine: every iPhone's Expo Go must be signed in to team-account/u,
    );
  });

  it("says plainly when no Expo account is signed in, and what the owner runs", () => {
    const text = guide({ expoAccount: null });
    expect(text).toMatch(
      /No Expo account is signed in on this machine \(the app's manifest names none\), so an iPhone in Expo Go will be refused\. The owner signs in, in this checkout's apps\/mobile folder: npx expo login/u,
    );
    expect(text).toMatch(/Safari/u);
  });

  it("draws two rows of modules to a line inside a border", () => {
    // A 2 by 2 code: dark, light / light, dark.
    expect(drawQr(new Uint8Array([1, 0, 0, 1]))).toEqual([
      "\u2584\u2584\u2584\u2584",
      "\u2588\u2584\u2580\u2588",
      "\u2580\u2580\u2580\u2580",
    ]);
  });

  it("draws a code with the encoder Expo's command line uses", () => {
    const lines = qrLines(
      "exp://192.168.1.87:8101",
      join(WORKTREE_ROOT, "apps", "mobile"),
    );
    expect(lines).not.toBeNull();
    expect((lines ?? []).length).toBeGreaterThan(10);
  });
});
