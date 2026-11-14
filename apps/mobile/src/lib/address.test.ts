/**
 * Tests of the web build's address parameters, imported by the web file's exact
 * name with `window` stood in, and of its twin for phones.
 *
 * They tie the web variant to its native twin: deleting `address.web.ts` fails
 * the import here, and the two must export the same names.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import * as nativeAddress from "./address.native";
import * as webAddress from "./address.web";

/** A window with the given page query and an empty session storage. */
function standInWindow(search: string): Map<string, string> {
  const session = new Map<string, string>();
  vi.stubGlobal("window", {
    location: { search },
    sessionStorage: {
      getItem: (key: string) => session.get(key) ?? null,
      setItem: (key: string, value: string) => session.set(key, value),
    },
  });
  return session;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("address.web", () => {
  it("exports the same names as its twin for phones", () => {
    expect(Object.keys(webAddress).sort()).toEqual(
      Object.keys(nativeAddress).sort(),
    );
  });

  it("reads the page's parameters and keeps them for the tab", () => {
    const session = standInWindow("?user=alice&lat=1&lng=2&other=x");
    expect(webAddress.readAddressParams()).toEqual({
      userId: "alice",
      position: { lat: 1, lng: 2 },
      ignored: [],
    });
    expect(session.get("proximity.addressParams")).toBe(
      "user=alice&lat=1&lng=2",
    );
  });

  it("uses the tab's kept parameters when the page has none", () => {
    const session = standInWindow("");
    session.set("proximity.addressParams", "user=bob");
    expect(webAddress.readAddressParams().userId).toBe("bob");
  });

  it("reads the parameters where URLSearchParams has no size, as on Safari before 17", () => {
    const original = Object.getOwnPropertyDescriptor(
      URLSearchParams.prototype,
      "size",
    );
    Object.defineProperty(URLSearchParams.prototype, "size", {
      configurable: true,
      get: () => undefined,
    });
    try {
      standInWindow("?user=carol");
      expect(webAddress.readAddressParams().userId).toBe("carol");
    } finally {
      if (original !== undefined) {
        Object.defineProperty(URLSearchParams.prototype, "size", original);
      }
    }
  });
});

describe("address, for phones", () => {
  it("has no parameters", () => {
    expect(nativeAddress.readAddressParams()).toEqual({
      userId: null,
      position: null,
      ignored: [],
    });
  });
});
