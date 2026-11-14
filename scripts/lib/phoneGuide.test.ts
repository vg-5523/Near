/**
 * Tests of the guide phone mode prints: its addresses, what it says the check
 * does not prove, and the QR code.
 */

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { WORKTREE_ROOT } from "./cli.ts";
import { drawQr, phoneGuide, qrLines } from "./phoneGuide.ts";
import { slotEnv } from "./slots.ts";

const reach = {
  kind: "network",
  address: "192.168.1.87",
  adapter: "Ethernet",
  why: "given with --address",
} as const;

describe("the phone guide", () => {
  it("names the slot's addresses at the chosen address, and what was not proven", () => {
    const text = phoneGuide({
      reach,
      slot: slotEnv(1),
      worktree: "C:/work/tree",
      branch: "t3/x",
      qr: null,
    }).join("\n");
    expect(text).toContain("exp://192.168.1.87:8101");
    expect(text).toContain("http://192.168.1.87:8101");
    expect(text).toContain("http://192.168.1.87:3101/whoami");
    expect(text).toContain('"Ethernet" (given with --address)');
    expect(text).toMatch(/does not prove a phone can reach them/u);
    expect(text).toMatch(/Windows Security/u);
    expect(text).toMatch(/Nothing here changes the firewall/u);
    expect(text).toMatch(/worktree C:\/work\/tree, slot 1, branch t3\/x/u);
    expect(text).toMatch(/No QR code/u);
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
