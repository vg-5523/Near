/**
 * Tests of how the app asks the device for one reading: which accuracy it
 * asks for, given the platform and the provider report, and how that report
 * is read without ever costing the reading.
 */

import { describe, expect, it } from "vitest";
import {
  APP_ACCURACY,
  accuracyFor,
  describeError,
  fixRequest,
  readProviderReport,
  type ProviderAnswer,
  type ProviderReport,
} from "./deviceReading";

/** Made-up library values, distinct so a wrong pick shows. */
const VALUES = {
  balanced: 3,
  high: 4,
  highest: 5,
  bestForNavigation: 6,
} as const;

function read(answer: ProviderAnswer): ProviderReport {
  return {
    kind: "read",
    tookMs: 5,
    value: {
      isLocationServicesEnabled: answer.locationServicesEnabled ?? null,
      isBackgroundModeEnabled: answer.backgroundModeEnabled ?? null,
      isGpsAvailable: answer.gpsAvailable ?? null,
      isNetworkAvailable: answer.networkAvailable ?? null,
      isPassiveAvailable: answer.passiveAvailable ?? null,
    },
  };
}

const NETWORK_OFF_GPS_ON = read({
  locationServicesEnabled: true,
  gpsAvailable: true,
  networkAvailable: false,
  passiveAvailable: true,
});

describe("accuracyFor", () => {
  it("asks for High on Android when the network provider is off and gps is on", () => {
    expect(accuracyFor("android", NETWORK_OFF_GPS_ON)).toEqual({
      accuracy: "high",
      reason: "networkOff",
    });
  });

  it("asks as the app always has on Android when the network provider is on", () => {
    expect(
      accuracyFor(
        "android",
        read({ gpsAvailable: true, networkAvailable: true }),
      ),
    ).toEqual({ accuracy: APP_ACCURACY, reason: "usual" });
  });

  it("asks as the app always has on Android when gps is off too", () => {
    expect(
      accuracyFor(
        "android",
        read({ gpsAvailable: false, networkAvailable: false }),
      ),
    ).toEqual({ accuracy: APP_ACCURACY, reason: "usual" });
  });

  it("asks as the app always has when the report leaves a provider out", () => {
    expect(accuracyFor("android", read({ networkAvailable: false }))).toEqual({
      accuracy: APP_ACCURACY,
      reason: "usual",
    });
    expect(accuracyFor("android", read({ gpsAvailable: true }))).toEqual({
      accuracy: APP_ACCURACY,
      reason: "usual",
    });
  });

  it("asks as the app always has when the report failed or did not answer in time", () => {
    for (const report of [
      { kind: "failed", code: "E", message: "made up", tookMs: 3 },
      { kind: "timedOut", tookMs: 1_000 },
    ] as const) {
      expect(accuracyFor("android", report)).toEqual({
        accuracy: APP_ACCURACY,
        reason: "noReport",
      });
    }
  });

  it("changes nothing on iOS or the web, whatever the report says", () => {
    for (const platform of ["ios", "web"]) {
      expect(accuracyFor(platform, NETWORK_OFF_GPS_ON)).toEqual({
        accuracy: APP_ACCURACY,
        reason: "notAndroid",
      });
      expect(accuracyFor(platform, { kind: "notAsked" })).toEqual({
        accuracy: APP_ACCURACY,
        reason: "notAndroid",
      });
    }
  });
});

describe("fixRequest", () => {
  it("is Balanced, the accuracy the app has always asked for", () => {
    expect(APP_ACCURACY).toBe("balanced");
  });

  it("with the app's accuracy, is exactly the request the app has always made", () => {
    for (const mayShowUserSettingsDialog of [true, false]) {
      expect(
        fixRequest(APP_ACCURACY, VALUES, mayShowUserSettingsDialog),
      ).toStrictEqual({
        accuracy: VALUES.balanced,
        mayShowUserSettingsDialog,
      });
    }
  });

  it("with High, asks for the library's High and nothing more", () => {
    expect(fixRequest("high", VALUES, false)).toStrictEqual({
      accuracy: VALUES.high,
      mayShowUserSettingsDialog: false,
    });
  });
});

describe("readProviderReport", () => {
  function clock() {
    let nowMs = 0;
    return {
      now: () => nowMs,
      advance: (ms: number) => {
        nowMs += ms;
      },
    };
  }

  it("does not ask the library off Android", async () => {
    let asked = 0;
    const report = await readProviderReport(
      "ios",
      () => {
        asked += 1;
        return Promise.resolve({});
      },
      () => 0,
      1_000,
    );
    expect(report).toEqual({ kind: "notAsked" });
    expect(asked).toBe(0);
  });

  it("gives the library's answer on Android, with how long it took", async () => {
    const time = clock();
    const report = await readProviderReport(
      "android",
      () => {
        time.advance(7);
        return Promise.resolve({ gpsAvailable: true, networkAvailable: false });
      },
      time.now,
      1_000,
    );
    expect(report).toEqual({
      kind: "read",
      tookMs: 7,
      value: {
        isLocationServicesEnabled: null,
        isBackgroundModeEnabled: null,
        isGpsAvailable: true,
        isNetworkAvailable: false,
        isPassiveAvailable: null,
      },
    });
  });

  it("gives the library's error when the report fails", async () => {
    const report = await readProviderReport(
      "android",
      () =>
        Promise.reject(
          Object.assign(new Error("made-up failure"), { code: "ERR_MADE_UP" }),
        ),
      () => 0,
      1_000,
    );
    expect(report).toEqual({
      kind: "failed",
      code: "ERR_MADE_UP",
      message: "made-up failure",
      tookMs: 0,
    });
  });

  it("stops waiting for a report that does not answer in time", async () => {
    const started = Date.now();
    const report = await readProviderReport(
      "android",
      () => new Promise<ProviderAnswer>(() => undefined),
      () => Date.now(),
      20,
    );
    expect(report.kind).toBe("timedOut");
    expect(Date.now() - started).toBeLessThan(1_000);
  });
});

describe("describeError", () => {
  it("gives the library's code and message", () => {
    expect(
      describeError(Object.assign(new Error("made up"), { code: "E_X" })),
    ).toEqual({ code: "E_X", message: "made up" });
  });

  it("gives a browser's numeric code as text, and no code when there is none", () => {
    expect(describeError({ code: 3, message: "Timeout expired" })).toEqual({
      code: "3",
      message: "Timeout expired",
    });
    expect(describeError("plain")).toEqual({ code: null, message: "plain" });
  });
});
