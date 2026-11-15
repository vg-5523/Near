/**
 * Tests of how the app asks the device for one reading: which accuracy it
 * asks for, given the platform and the provider report, and how that report
 * is read without ever costing the reading.
 */

import { describe, expect, it } from "vitest";
import { REPORT_INTERVAL_MS } from "@proximity/shared/protocol";
import {
  APP_ACCURACY,
  WEB_READING_MAX_AGE_MS,
  WEB_READING_TIMEOUT_MS,
  accuracyFor,
  askForFix,
  browserFixRequest,
  describeError,
  fixRequest,
  logDeviceFailure,
  readProviderReport,
  type DeviceAccuracy,
  type FixDecision,
  type FixRequest,
  type ProviderAnswer,
  type ProviderReport,
} from "./deviceReading";
import type { LogFields, Logger } from "./log";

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

  it("asks Balanced on Android when the network provider is on", () => {
    expect(
      accuracyFor(
        "android",
        read({ gpsAvailable: true, networkAvailable: true }),
      ),
    ).toEqual({ accuracy: APP_ACCURACY, reason: "usual" });
  });

  it("asks Balanced on Android when gps is off too", () => {
    expect(
      accuracyFor(
        "android",
        read({ gpsAvailable: false, networkAvailable: false }),
      ),
    ).toEqual({ accuracy: APP_ACCURACY, reason: "usual" });
  });

  it("asks Balanced when the report leaves a provider out", () => {
    expect(accuracyFor("android", read({ networkAvailable: false }))).toEqual({
      accuracy: APP_ACCURACY,
      reason: "usual",
    });
    expect(accuracyFor("android", read({ gpsAvailable: true }))).toEqual({
      accuracy: APP_ACCURACY,
      reason: "usual",
    });
  });

  it("asks Balanced when the report failed or did not answer in time", () => {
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

  it("changes nothing on iOS, whatever the report says", () => {
    expect(accuracyFor("ios", NETWORK_OFF_GPS_ON)).toEqual({
      accuracy: APP_ACCURACY,
      reason: "notAndroid",
    });
    expect(accuracyFor("ios", { kind: "notAsked" })).toEqual({
      accuracy: APP_ACCURACY,
      reason: "notAndroid",
    });
  });

  it("asks for High in a browser, whatever the report says", () => {
    for (const report of [NETWORK_OFF_GPS_ON, { kind: "notAsked" }] as const) {
      expect(accuracyFor("web", report)).toEqual({
        accuracy: "high",
        reason: "web",
      });
    }
  });
});

describe("fixRequest", () => {
  it("is Balanced, when the rule does not choose High", () => {
    expect(APP_ACCURACY).toBe("balanced");
  });

  it("with the app's accuracy, is Balanced and the dialog's flag, and nothing else", () => {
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

describe("browserFixRequest", () => {
  it("keeps a cached position, and lets the browser work, five seconds less than the report interval", () => {
    expect(WEB_READING_MAX_AGE_MS).toBe(REPORT_INTERVAL_MS - 5_000);
    expect(WEB_READING_TIMEOUT_MS).toBe(WEB_READING_MAX_AGE_MS);
  });

  it("keeps a fix that came after the app's 10 s wait for the next report", () => {
    // A fix made 10.5 s into one report's ask is this old when the next
    // report asks, one interval after that ask.
    const lateFixAgeAtNextReportMs = REPORT_INTERVAL_MS - 10_500;
    expect(lateFixAgeAtNextReportMs).toBeLessThanOrEqual(
      WEB_READING_MAX_AGE_MS,
    );
  });

  it("with High, adds the browser's high accuracy, the age bound and its own wait", () => {
    expect(browserFixRequest("high", VALUES, true)).toStrictEqual({
      accuracy: VALUES.high,
      mayShowUserSettingsDialog: true,
      enableHighAccuracy: true,
      maximumAge: WEB_READING_MAX_AGE_MS,
      timeout: WEB_READING_TIMEOUT_MS,
    });
  });

  it("asks the browser's high accuracy for every accuracy sharper than Balanced, and the bound and wait for each", () => {
    for (const accuracy of ["high", "highest", "bestForNavigation"] as const) {
      expect(browserFixRequest(accuracy, VALUES, false)).toMatchObject({
        accuracy: VALUES[accuracy],
        enableHighAccuracy: true,
        maximumAge: WEB_READING_MAX_AGE_MS,
        timeout: WEB_READING_TIMEOUT_MS,
      });
    }
    // DIAG(android-position): only the debug screen's choice can ask Balanced in a browser.
    expect(browserFixRequest("balanced", VALUES, false)).toMatchObject({
      accuracy: VALUES.balanced,
      enableHighAccuracy: false,
      maximumAge: WEB_READING_MAX_AGE_MS,
      timeout: WEB_READING_TIMEOUT_MS,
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

describe("readProviderReport, when the library throws at once", () => {
  it("gives the error as a failed report, without rejecting", async () => {
    const report = await readProviderReport(
      "android",
      () => {
        throw Object.assign(new Error("thrown at once"), { code: "E_SYNC" });
      },
      () => 0,
      1_000,
    );
    expect(report).toEqual({
      kind: "failed",
      code: "E_SYNC",
      message: "thrown at once",
      tookMs: 0,
    });
  });
});

interface Line {
  readonly level: string;
  readonly message: string;
  readonly fields: LogFields;
}

function recordingLogger(lines: Line[]): Logger {
  const at =
    (level: string) =>
    (message: string, fields?: LogFields): void => {
      lines.push({ level, message, fields: fields ?? {} });
    };
  const logger: Logger = {
    error: at("error"),
    warn: at("warn"),
    info: at("info"),
    debug: at("debug"),
    child: () => logger,
  };
  return logger;
}

describe("askForFix", () => {
  /** Runs one reading on `platform` with the provider answer or failure handed in. */
  async function ask(options: {
    readonly platform?: string;
    readonly providers: () => Promise<ProviderAnswer>;
    // DIAG(android-position)
    readonly override?: DeviceAccuracy | null;
    readonly mayShowUserSettingsDialog?: boolean;
  }) {
    const lines: Line[] = [];
    const asked: { request: FixRequest<number>; decision: FixDecision }[] = [];
    let providerReads = 0;
    const fix = await askForFix({
      platform: options.platform ?? "android",
      mayShowUserSettingsDialog: options.mayShowUserSettingsDialog ?? false,
      values: VALUES,
      readProviders: () => {
        providerReads += 1;
        return options.providers();
      },
      now: () => 0,
      log: recordingLogger(lines),
      // DIAG(android-position)
      override: options.override ?? null,
      read: (request, decision) => {
        asked.push({ request, decision });
        return Promise.resolve("the fix");
      },
    });
    return { fix, lines, asked, providerReads };
  }

  it("hands the rule's High to the reading when the network provider is off", async () => {
    const run = await ask({
      providers: () =>
        Promise.resolve({ gpsAvailable: true, networkAvailable: false }),
    });
    expect(run.fix).toBe("the fix");
    expect(run.asked).toHaveLength(1);
    expect(run.asked[0]?.request).toStrictEqual({
      accuracy: VALUES.high,
      mayShowUserSettingsDialog: false,
    });
    expect(run.asked[0]?.decision).toMatchObject({
      accuracy: "high",
      ruled: { accuracy: "high", reason: "networkOff" },
      // DIAG(android-position)
      isOverridden: false,
    });
  });

  it("asks for Balanced, with the dialog as given, when the provider report fails", async () => {
    const run = await ask({
      providers: () => Promise.reject(new Error("made-up failure")),
      mayShowUserSettingsDialog: true,
    });
    expect(run.asked[0]?.request).toStrictEqual({
      accuracy: VALUES.balanced,
      mayShowUserSettingsDialog: true,
    });
    expect(run.asked[0]?.decision.ruled.reason).toBe("noReport");
  });

  it("does not read the providers on iOS, and asks for Balanced and nothing more", async () => {
    const run = await ask({
      platform: "ios",
      providers: () => Promise.resolve({ networkAvailable: false }),
    });
    expect(run.providerReads).toBe(0);
    expect(run.asked[0]?.request).toStrictEqual({
      accuracy: VALUES.balanced,
      mayShowUserSettingsDialog: false,
    });
  });

  it("asks Android for Balanced with the network on, and nothing more", async () => {
    const run = await ask({
      providers: () =>
        Promise.resolve({ gpsAvailable: true, networkAvailable: true }),
      mayShowUserSettingsDialog: true,
    });
    expect(run.asked[0]?.request).toStrictEqual({
      accuracy: VALUES.balanced,
      mayShowUserSettingsDialog: true,
    });
  });

  it("asks a browser for its high accuracy, a cached position no older than the bound and its own wait, without reading the providers", async () => {
    const run = await ask({
      platform: "web",
      providers: () => Promise.resolve({ locationServicesEnabled: true }),
    });
    expect(run.providerReads).toBe(0);
    expect(run.asked[0]?.request).toStrictEqual({
      accuracy: VALUES.high,
      mayShowUserSettingsDialog: false,
      enableHighAccuracy: true,
      maximumAge: WEB_READING_MAX_AGE_MS,
      timeout: WEB_READING_TIMEOUT_MS,
    });
    expect(run.asked[0]?.decision).toMatchObject({
      accuracy: "high",
      ruled: { accuracy: "high", reason: "web" },
      // DIAG(android-position)
      isOverridden: false,
    });
  });

  it("puts the browser's options over the library's own, as its web code spreads them", async () => {
    const run = await ask({
      platform: "web",
      providers: () => Promise.resolve({}),
    });
    const request = run.asked[0]?.request;
    // The library's web call: its defaults, then the app's options spread over them.
    const handedToBrowser = {
      maximumAge: Infinity,
      enableHighAccuracy: (request?.accuracy ?? 0) > VALUES.balanced,
      ...request,
    };
    expect(handedToBrowser.enableHighAccuracy).toBe(true);
    expect(handedToBrowser.maximumAge).toBe(WEB_READING_MAX_AGE_MS);
    expect(handedToBrowser.timeout).toBe(WEB_READING_TIMEOUT_MS);
  });

  // DIAG(android-position)
  it("asks for the debug screen's choice over the rule's", async () => {
    const run = await ask({
      override: "balanced",
      providers: () =>
        Promise.resolve({ gpsAvailable: true, networkAvailable: false }),
    });
    expect(run.asked[0]?.request.accuracy).toBe(VALUES.balanced);
    expect(run.asked[0]?.decision).toMatchObject({
      accuracy: "balanced",
      ruled: { accuracy: "high", reason: "networkOff" },
      isOverridden: true,
    });
  });

  it("logs the rule's choice and a failed report in one debug line, with no position", async () => {
    const run = await ask({
      providers: () =>
        Promise.reject(
          Object.assign(new Error("made-up failure"), { code: "E_REPORT" }),
        ),
    });
    expect(run.lines).toEqual([
      {
        level: "debug",
        message: "device reading accuracy chosen",
        fields: {
          accuracy: "balanced",
          reason: "noReport",
          report: "failed",
          reportTookMs: 0,
          reportCode: "E_REPORT",
        },
      },
    ]);
  });
});

describe("logDeviceFailure", () => {
  it("writes one warning with the library's code and message, and nothing else", () => {
    const lines: Line[] = [];
    logDeviceFailure(
      recordingLogger(lines),
      Object.assign(new Error("Current location is unavailable"), {
        code: "ERR_CURRENT_LOCATION_IS_UNAVAILABLE",
      }),
    );
    expect(lines).toEqual([
      {
        level: "warn",
        message: "device position failed",
        fields: {
          code: "ERR_CURRENT_LOCATION_IS_UNAVAILABLE",
          message: "Current location is unavailable",
        },
      },
    ]);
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
