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
  withExpoAccount: false,
} as const;

function guide(overrides: Partial<GuideInput> = {}): string {
  return phoneGuide({
    reach,
    slot: slotEnv(1),
    worktree: "C:/work/tree",
    branch: "t3/x",
    qr: null,
    logPath: "C:\\work\\tree\\.dev\\logs\\phone.log",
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
    expect(text).toMatch(/Nothing here changes the firewall/u);
    expect(text).toMatch(/worktree C:\/work\/tree, slot 1, branch t3\/x/u);
    expect(text).toMatch(/No QR code/u);
  });

  it("says where the code and these lines are kept, for a person who did not run the command", () => {
    expect(guide()).toContain(
      "These lines and the code are also in C:\\work\\tree\\.dev\\logs\\phone.log",
    );
  });

  it("tells an iPhone to expect a refusal in Expo Go while Expo stays offline, and to use Safari", () => {
    const text = guide();
    expect(text).toMatch(
      /An iPhone in Expo Go is expected to be refused: Expo is kept offline, so the app does not name this machine's Expo account, which Expo Go on an iPhone checks\.[\s\S]*in Safari instead/u,
    );
  });

  it("says, when Expo is online, that the iPhone must be signed in to this machine's Expo account", () => {
    const text = guide({ reach: { ...reach, withExpoAccount: true } });
    expect(text).toMatch(
      /Expo is online with this machine's Expo account: an iPhone's Expo Go must be signed in to the same account/u,
    );
    expect(text).not.toMatch(/expected to be refused/u);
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
