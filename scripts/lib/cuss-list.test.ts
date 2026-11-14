/**
 * Tests of reading a cuss filter list file, over made-up lines.
 */

import { describe, expect, it } from "vitest";
import { cussListModule, parseCussList } from "./cuss-list.ts";

const BYTE_ORDER_MARK = String.fromCharCode(0xfeff);
const E_ACUTE = String.fromCharCode(0xe9);

describe("parseCussList", () => {
  it("reads one entry a line, skipping notes and blank lines, in order, with CR LF endings", () => {
    expect(
      parseCussList("# notes\r\n## section\r\nzorp\r\n\r\nblim\r\nz0rp\r\n"),
    ).toEqual(["zorp", "blim", "z0rp"]);
  });

  it("reads a file with LF endings and no last line ending", () => {
    expect(parseCussList("zorp\nblim")).toEqual(["zorp", "blim"]);
  });

  it("strips a byte-order mark at the start of the file", () => {
    expect(parseCussList(`${BYTE_ORDER_MARK}zorp\r\nblim\r\n`)).toEqual([
      "zorp",
      "blim",
    ]);
    expect(parseCussList(`${BYTE_ORDER_MARK}# notes\nzorp\n`)).toEqual([
      "zorp",
    ]);
  });

  it("accepts a Latin letter from U+00C0 to U+024F", () => {
    expect(parseCussList(`zorp${E_ACUTE}\n`)).toEqual([`zorp${E_ACUTE}`]);
  });

  it.each([
    ["a capital", "Zorp"],
    ["a space inside", "zo rp"],
    ["a space after", "zorp "],
    ["a hyphen", "zo-rp"],
    ["an apostrophe", "zorp's"],
    ["a combining mark", `zorp${String.fromCharCode(0x301)}`],
    ["a byte-order mark not at the start", `zorp${BYTE_ORDER_MARK}`],
  ])("refuses an entry with %s, naming its line only", (_label, entry) => {
    expect(() => parseCussList(`# notes\nblim\n${entry}\n`)).toThrow(
      /^line 3 is not one lowercase whole word/u,
    );
  });

  it("refuses an entry listed twice, naming both lines", () => {
    expect(() => parseCussList("zorp\nblim\nzorp\n")).toThrow(
      "line 3 repeats the entry on line 1",
    );
  });

  it("refuses a file with no entries", () => {
    expect(() => parseCussList("# only notes\r\n\r\n")).toThrow(
      "the file has no entries",
    );
  });
});

describe("cussListModule", () => {
  it("writes each entry on its own line, in order", () => {
    const source = cussListModule(["zorp", "blim"]);
    expect(source).toContain(
      'export const CUSS_LIST: readonly string[] = [\n  "zorp",\n  "blim",\n];\n',
    );
  });
});
