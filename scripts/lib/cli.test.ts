/**
 * Tests of `runTool`: every way an entry can fail ends in one message and a
 * non-zero exit.
 */

import { describe, expect, it } from "vitest";
import { runTool, type ToolOutput } from "./cli.ts";
import { ToolError } from "./git.ts";

function recorder(): ToolOutput & { lines: unknown[][]; failed: number } {
  const recorded = {
    lines: [] as unknown[][],
    failed: 0,
    error: (...parts: unknown[]) => {
      recorded.lines.push(parts);
    },
    fail: () => {
      recorded.failed++;
    },
  };
  return recorded;
}

describe("runTool", () => {
  it("prints a refusal thrown before any promise as one line", async () => {
    const output = recorder();
    await runTool(
      "tool",
      () => {
        throw new ToolError("no.");
      },
      output,
    );
    expect(output.lines).toEqual([["tool: no."]]);
    expect(output.failed).toBe(1);
  });

  it("prints a refusal from an async entry as one line", async () => {
    const output = recorder();
    await runTool("tool", () => Promise.reject(new ToolError("no.")), output);
    expect(output.lines).toEqual([["tool: no."]]);
    expect(output.failed).toBe(1);
  });

  it("prints anything else with its error, as a bug", async () => {
    const output = recorder();
    const bug = new TypeError("broken");
    await runTool(
      "tool",
      () => {
        throw bug;
      },
      output,
    );
    expect(output.lines).toEqual([["tool failed:", bug]]);
    expect(output.failed).toBe(1);
  });

  it("fails on false and stays quiet on true", async () => {
    const output = recorder();
    await runTool("tool", () => false, output);
    expect(output.failed).toBe(1);
    await runTool("tool", () => Promise.resolve(true), output);
    expect(output.failed).toBe(1);
    expect(output.lines).toEqual([]);
  });
});
