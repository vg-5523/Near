/**
 * Tests of what `workspaces.js` refuses: a workspace entry in any but its one
 * spelling, and a tsconfig with no inputs of its own.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { hasOwnInputs, normaliseWorkspaceEntry } from "./workspaces.js";

describe("normaliseWorkspaceEntry", () => {
  it("accepts a plain folder directly under packages/ or apps/", () => {
    expect(normaliseWorkspaceEntry("packages/shared")).toBe("packages/shared");
    expect(normaliseWorkspaceEntry("apps/server")).toBe("apps/server");
  });

  it.each(["./packages/shared", "packages/shared/", "packages\\shared"])(
    "refuses %s, naming the spelling to write",
    (entry) => {
      expect(() => normaliseWorkspaceEntry(entry)).toThrow(
        /must be written "packages\/shared"/u,
      );
    },
  );

  it.each(["packages/*", "../x", "apps/a/b", "tools/x", "packages/..", "apps"])(
    "refuses %s",
    (entry) => {
      expect(() => normaliseWorkspaceEntry(entry)).toThrow(
        /must be a plain folder directly under packages\/ or apps\//u,
      );
    },
  );
});

describe("hasOwnInputs", () => {
  let folder: string;

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "workspaces-test-"));
  });

  afterEach(() => {
    rmSync(folder, { recursive: true, force: true });
  });

  function tsconfig(content: string): string {
    const path = join(folder, "tsconfig.json");
    writeFileSync(path, content);
    return path;
  }

  it("refuses a tsconfig with only extends, or with empty inputs", () => {
    expect(hasOwnInputs(tsconfig('{ "extends": "./base.json" }'))).toBe(false);
    expect(hasOwnInputs(tsconfig('{ "include": [], "files": [] }'))).toBe(
      false,
    );
  });

  it("accepts an include or files of its own, comments and trailing commas too", () => {
    expect(
      hasOwnInputs(tsconfig('{\n  // a comment\n  "include": ["src"],\n}')),
    ).toBe(true);
    expect(hasOwnInputs(tsconfig('{ "files": ["a.ts"] }'))).toBe(true);
  });

  it("throws on a tsconfig that cannot be parsed", () => {
    expect(() => hasOwnInputs(tsconfig("{ nope"))).toThrow(/cannot be parsed/u);
  });
});
