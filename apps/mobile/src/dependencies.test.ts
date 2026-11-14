/**
 * Every library the app depends on is in the Expo SDK's map of the libraries it
 * supports (`expo/bundledNativeModules.json`), or on the short list below of
 * libraries with no native code.
 *
 * Expo's own dependency check passes a library that map does not know, which is
 * the likeliest kind to be missing from Expo Go; this test refuses it. The map is
 * not a list of what Expo Go contains, though: it also names libraries that need
 * a development build, such as react-native-keyboard-controller, so a library in
 * the map still needs checking in Expo Go. A development dependency is never
 * bundled, so only `dependencies` are checked.
 */

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/** Dependencies with no native code of their own, and why each is safe in Expo Go. */
const ALLOWED_OUTSIDE_THE_SDK_MAP: Readonly<Record<string, string>> = {
  "@proximity/shared": "this repository's pure TypeScript package",
  expo: "the SDK itself, whose native code is Expo Go",
  "socket.io-client": "pure JavaScript over the platform's WebSocket and fetch",
};

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8"));
}

function keysOf(value: unknown, field: string): string[] {
  if (typeof value !== "object" || value === null || !(field in value)) {
    return [];
  }
  const inner: unknown = (value as Record<string, unknown>)[field];
  return typeof inner === "object" && inner !== null ? Object.keys(inner) : [];
}

describe("the app's dependencies", () => {
  it("are all in Expo's SDK map or on the list of libraries with no native code", () => {
    const require = createRequire(import.meta.url);
    const sdkMap = readJson(require.resolve("expo/bundledNativeModules.json"));
    const manifest = readJson(
      fileURLToPath(new URL("../package.json", import.meta.url)),
    );
    const inSdk = new Set(
      typeof sdkMap === "object" && sdkMap !== null ? Object.keys(sdkMap) : [],
    );
    expect(inSdk.size).toBeGreaterThan(0);
    const dependencies = keysOf(manifest, "dependencies");
    expect(dependencies).toContain("expo");
    const outside = dependencies.filter(
      (name) => !inSdk.has(name) && !(name in ALLOWED_OUTSIDE_THE_SDK_MAP),
    );
    expect(outside).toEqual([]);
  });
});
