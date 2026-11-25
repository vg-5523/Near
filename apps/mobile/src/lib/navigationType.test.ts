/**
 * DIAG(web-session): tests of the navigation type's two twins: the browser's
 * reads the navigation entry, guarded; the phone's calls nothing, since React
 * Native's `performance.getEntriesByType` exists and warns for "navigation".
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import * as onPhone from "./navigationType.native";
import * as inBrowser from "./navigationType.web";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the navigation type in a browser", () => {
  it("is read from the browser's navigation entry, and is null when that fails", () => {
    vi.stubGlobal("performance", {
      getEntriesByType: () => [{ type: "back_forward" }],
    });
    expect(inBrowser.browserNavigationType()).toBe("back_forward");
    vi.stubGlobal("performance", { getEntriesByType: () => [] });
    expect(inBrowser.browserNavigationType()).toBeNull();
    vi.stubGlobal("performance", {
      getEntriesByType: () => {
        throw new Error("blocked");
      },
    });
    expect(inBrowser.browserNavigationType()).toBeNull();
    vi.stubGlobal("performance", undefined);
    expect(inBrowser.browserNavigationType()).toBeNull();
  });
});

describe("the navigation type on a phone", () => {
  it("calls nothing on a performance that has getEntriesByType and would warn", () => {
    const warn = vi.fn();
    const getEntriesByType = vi.fn((type: string) => {
      if (type !== "mark" && type !== "measure") {
        warn("Deprecated API for given entry type.");
      }
      return [];
    });
    vi.stubGlobal("performance", { getEntriesByType });
    expect(onPhone.browserNavigationType()).toBeNull();
    expect(getEntriesByType).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});
