/**
 * Tests of how the tools start git: a variable that points git at another
 * repository never reaches a child.
 */

import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanChildEnv, git, samePath } from "./git.ts";

let base: string;
const saved = new Map<string, string | undefined>();

function setEnv(key: string, value: string): void {
  saved.set(key, process.env[key]);
  process.env[key] = value;
}

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), "git-test-"));
});

afterEach(() => {
  for (const [key, value] of saved) {
    if (value === undefined) {
      Reflect.deleteProperty(process.env, key);
    } else {
      process.env[key] = value;
    }
  }
  saved.clear();
  rmSync(base, { recursive: true, force: true });
});

describe("git children", () => {
  it("act on the folder they are given, whatever GIT_DIR this process has", () => {
    const repo = join(base, "repo");
    mkdirSync(repo);
    git(repo, ["init", "-q", "-b", "main"]);
    setEnv("GIT_DIR", join(base, "elsewhere", ".git"));
    setEnv("GIT_WORK_TREE", join(base, "elsewhere"));
    setEnv("GIT_INDEX_FILE", join(base, "elsewhere", "index"));
    expect(
      samePath(git(repo, ["rev-parse", "--show-toplevel"]).trim(), repo),
    ).toBe(true);
    const env = cleanChildEnv();
    expect(env["GIT_DIR"]).toBeUndefined();
    expect(env["GIT_WORK_TREE"]).toBeUndefined();
    expect(env["GIT_INDEX_FILE"]).toBeUndefined();
  });

  it("carry no npm settings", () => {
    setEnv("npm_config_forget", "true");
    expect(cleanChildEnv()["npm_config_forget"]).toBeUndefined();
  });
});
