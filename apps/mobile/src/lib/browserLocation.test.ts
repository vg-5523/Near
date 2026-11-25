/**
 * Tests of the browser's permission decided by its own geolocation call:
 * asking reaches the call whatever the Permissions API says, only
 * `PERMISSION_DENIED` is refused, and reading without asking never calls.
 */

import { describe, expect, it } from "vitest";
import {
  PERMISSION_DENIED_CODE,
  createBrowserPermission,
  type BrowserGeolocation,
  type BrowserLocationSources,
  type BrowserReadingOptions,
} from "./browserLocation";
import type { FixShape } from "./positionDiagnostics";

const OPTIONS: BrowserReadingOptions = {
  enableHighAccuracy: true,
  maximumAge: 25_000,
  timeout: 25_000,
};

const FIX: FixShape = {
  coords: { latitude: 48.8566, longitude: 2.3522, accuracy: 20 },
  timestamp: 0,
};

const TIMEOUT_CODE = 3;
const UNAVAILABLE_CODE = 2;

type CallAnswer = "position" | number;

/** A browser whose Permissions API says `api` (or has none) and whose call answers each of `answers` in turn. */
function browser(api: string | null, answers: CallAnswer[]) {
  const calls: BrowserReadingOptions[] = [];
  const geolocation: BrowserGeolocation = {
    getCurrentPosition(success, failure, options) {
      calls.push(options);
      const answer = answers.shift() ?? "position";
      if (answer === "position") {
        success(FIX);
      } else {
        failure({ code: answer, message: `code ${String(answer)}` });
      }
    },
  };
  const sources: BrowserLocationSources = {
    queryPermission: api === null ? null : () => Promise.resolve(api),
    geolocation,
  };
  return { permission: createBrowserPermission(sources, OPTIONS), calls };
}

describe("createBrowserPermission, asking", () => {
  it.each([["denied"], ["prompt"], ["granted"], [null]])(
    "makes the browser's call when the Permissions API says %s, with the app's options",
    async (api) => {
      const b = browser(api, ["position"]);
      const check = await b.permission.ask();
      expect(b.calls).toEqual([OPTIONS]);
      expect(check.answer).toBe("granted");
      expect(check.isBrowserCallMade).toBe(true);
      expect(check.fix).toEqual(FIX);
      expect(check.permissionsApi).toEqual(
        api === null ? { kind: "absent" } : { kind: "state", state: api },
      );
    },
  );

  it("is refused only by PERMISSION_DENIED", async () => {
    const b = browser("prompt", [PERMISSION_DENIED_CODE]);
    const check = await b.permission.ask();
    expect(check.answer).toBe("refused");
    expect(check.error).toEqual({ code: "1", message: "code 1" });
  });

  it.each([[TIMEOUT_CODE], [UNAVAILABLE_CODE]])(
    "is not refused by error code %s, so the reading after it is tried",
    async (code) => {
      const b = browser("denied", [code]);
      const check = await b.permission.ask();
      expect(check.answer).toBe("notRefused");
      expect(check.error?.code).toBe(String(code));
    },
  );

  it("records a Permissions API that fails, and still makes the call", async () => {
    const permission = createBrowserPermission(
      {
        queryPermission: () => Promise.reject(new Error("no such name")),
        geolocation: {
          getCurrentPosition(success) {
            success(FIX);
          },
        },
      },
      OPTIONS,
    );
    const check = await permission.ask();
    expect(check.permissionsApi).toEqual({
      kind: "failed",
      code: null,
      message: "no such name",
    });
    expect(check.answer).toBe("granted");
  });

  it("is not refused with no geolocation at all, and makes no call", async () => {
    const permission = createBrowserPermission(
      { queryPermission: null, geolocation: null },
      OPTIONS,
    );
    const check = await permission.ask();
    expect(check.answer).toBe("notRefused");
    expect(check.isBrowserCallMade).toBe(false);
  });
});

describe("createBrowserPermission, without asking", () => {
  it.each([["denied"], ["prompt"], [null]])(
    "never calls, and is refused when the Permissions API says %s and the page had no position",
    async (api) => {
      const b = browser(api, []);
      const check = await b.permission.checkWithoutAsking();
      expect(b.calls).toEqual([]);
      expect(check.answer).toBe("refused");
      expect(check.isBrowserCallMade).toBe(false);
    },
  );

  it("is granted when the Permissions API says granted", async () => {
    const b = browser("granted", []);
    expect((await b.permission.checkWithoutAsking()).answer).toBe("granted");
    expect(b.calls).toEqual([]);
  });

  it.each([["denied"], ["prompt"], [null]])(
    "is granted once an ask on this page gave a position, the Permissions API saying %s",
    async (api) => {
      const b = browser(api, ["position"]);
      await b.permission.ask();
      const check = await b.permission.checkWithoutAsking();
      expect(check.answer).toBe("granted");
      expect(check.hadReadOnPage).toBe(true);
      expect(b.calls).toHaveLength(1);
    },
  );

  it("is refused again after a reading the browser refused", async () => {
    const b = browser("prompt", ["position"]);
    await b.permission.ask();
    b.permission.readingFailed({ code: TIMEOUT_CODE });
    expect((await b.permission.checkWithoutAsking()).answer).toBe("granted");
    b.permission.readingFailed({ code: PERMISSION_DENIED_CODE });
    expect((await b.permission.checkWithoutAsking()).answer).toBe("refused");
  });

  it("is refused again after an ask the browser refused", async () => {
    const b = browser("prompt", ["position", PERMISSION_DENIED_CODE]);
    await b.permission.ask();
    await b.permission.ask();
    expect((await b.permission.checkWithoutAsking()).answer).toBe("refused");
  });
});
