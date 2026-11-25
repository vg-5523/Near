/**
 * Tests of DIAG(android-position): the record of attempts to read the
 * device's position, its bound, how it is worded, and the debug screen's
 * accuracy choice. How the choice overrides the rule is tested with
 * `askForFix` in `deviceReading.test.ts`.
 */

import { describe, expect, it } from "vitest";
import { say } from "../wording";
import { providerSnapshot as recordProviders } from "./deviceReading";
import type { LogFields, Logger } from "./log";
import {
  ATTEMPT_LIMIT,
  browserCheckRecorder,
  createPositionDiagnostics,
  loggableAttempt,
  recordPermission,
  type AttemptRequest,
  type ChoiceHandle,
  type DeviceAttempt,
  type FixShape,
} from "./positionDiagnostics";

const REQUEST: AttemptRequest = {
  call: "getCurrentPositionAsync",
  accuracy: "balanced",
  chosenBy: "usual",
  providerReport: {
    kind: "read",
    tookMs: 12,
    value: recordProviders({ gpsAvailable: true, networkAvailable: true }),
  },
  accuracyValue: "3",
  mayShowUserSettingsDialog: false,
};

/** A made-up reading. */
const FIX: FixShape = {
  coords: { latitude: 10.123456789, longitude: -20.5, accuracy: 12.34 },
  timestamp: 900,
  mocked: false,
};

interface Line {
  readonly message: string;
  readonly fields: LogFields;
}

function recordingLogger(lines: Line[]): Logger {
  const write = (message: string, fields?: LogFields): void => {
    lines.push({ message, fields: fields ?? {} });
  };
  const logger: Logger = {
    error: write,
    warn: write,
    info: write,
    debug: write,
    child: () => logger,
  };
  return logger;
}

function setUp(platform = "android") {
  let nowMs = 1_000;
  const lines: Line[] = [];
  const diagnostics = createPositionDiagnostics({
    now: () => nowMs,
    platform,
    appWaitMs: 10_000,
    log: recordingLogger(lines),
  });
  return {
    diagnostics,
    lines,
    setNow: (ms: number) => {
      nowMs = ms;
    },
  };
}

function only(attempts: readonly DeviceAttempt[]): DeviceAttempt {
  const [attempt] = attempts;
  if (attempt === undefined) {
    throw new Error("no attempt was recorded");
  }
  return attempt;
}

/** Lets every settled promise's handlers run. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("the debug screen's accuracy choice", () => {
  it("starts with none, which leaves the accuracy to the app's rule, and tells subscribers of each change", () => {
    const { diagnostics } = setUp();
    expect(diagnostics.accuracy()).toBeNull();
    let told = 0;
    diagnostics.subscribe(() => {
      told += 1;
    });
    diagnostics.chooseAccuracy("balanced");
    expect(diagnostics.accuracy()).toBe("balanced");
    expect(told).toBe(1);
    diagnostics.chooseAccuracy(null);
    expect(diagnostics.accuracy()).toBeNull();
    expect(told).toBe(2);
  });
});

describe("an attempt", () => {
  it("records a reading: where, the device's accuracy, its age and how long it took", async () => {
    const { diagnostics, setNow } = setUp();
    const attempt = diagnostics.begin(REQUEST, null);
    expect(only(diagnostics.attempts()).outcome).toEqual({ kind: "waiting" });
    setNow(1_250);
    const returned = await attempt.track(Promise.resolve(FIX));
    expect(returned).toBe(FIX);
    const recorded = only(diagnostics.attempts());
    expect(recorded.endedAfterMs).toBe(250);
    expect(recorded.outcome).toEqual({
      kind: "reading",
      fix: {
        position: { lat: 10.123456789, lng: -20.5 },
        accuracyM: 12.34,
        ageMs: 350,
        isMocked: false,
      },
    });
    expect(say("debug.diag.ended", { attempt: recorded })).toBe(
      "Ended after 250 ms with a reading: 10.123457, -20.500000, accuracy 12.3 m, 350 ms old, mocked: no",
    );
  });

  it("records the library's error code and message, and the caller still gets the error", async () => {
    const { diagnostics, setNow } = setUp();
    const attempt = diagnostics.begin(REQUEST, null);
    const failure = Object.assign(new Error("Made-up failure"), {
      code: "ERR_MADE_UP",
    });
    setNow(1_040);
    await expect(attempt.track(Promise.reject(failure))).rejects.toBe(failure);
    await settle();
    const recorded = only(diagnostics.attempts());
    expect(recorded.outcome).toEqual({
      kind: "error",
      code: "ERR_MADE_UP",
      message: "Made-up failure",
    });
    expect(say("debug.diag.ended", { attempt: recorded })).toBe(
      'Ended after 40 ms with an error: code ERR_MADE_UP, "Made-up failure"',
    );
  });

  it("is marked when the app stops waiting before the call ends, and keeps the late answer", async () => {
    const { diagnostics, setNow } = setUp();
    let answer: (fix: FixShape) => void = () => undefined;
    const call = new Promise<FixShape>((resolve) => {
      answer = resolve;
    });
    const choosing = diagnostics.watchChoice(
      (choice) =>
        new Promise<string>((resolve) => {
          const attempt = diagnostics.begin(REQUEST, choice);
          void attempt.track(call);
          setNow(11_000);
          resolve("unavailable");
        }),
    );
    expect(await choosing).toBe("unavailable");
    let recorded = only(diagnostics.attempts());
    expect(recorded.appStoppedWaitingAfterMs).toBe(10_000);
    expect(recorded.outcome).toEqual({ kind: "waiting" });
    expect(say("debug.diag.stoppedWaiting", { attempt: recorded })).toMatch(
      /^The app's own time ran out: it stopped waiting 10\.0 s after the call began/u,
    );

    setNow(15_000);
    answer(FIX);
    await settle();
    recorded = only(diagnostics.attempts());
    expect(recorded.outcome.kind).toBe("reading");
    expect(recorded.endedAfterMs).toBe(14_000);
    expect(recorded.appStoppedWaitingAfterMs).toBe(10_000);
  });

  it("is marked at once when it begins after the app stopped waiting on its choice", async () => {
    const { diagnostics, setNow } = setUp();
    const handed: ChoiceHandle[] = [];
    const choice = await diagnostics.watchChoice((handle) => {
      handed.push(handle);
      return Promise.resolve("unavailable");
    });
    expect(choice).toBe("unavailable");
    const [ended] = handed;
    if (ended === undefined) {
      throw new Error("the choice was not handed its handle");
    }
    setNow(1_400);
    const attempt = diagnostics.begin(REQUEST, ended);
    await attempt.track(Promise.resolve(FIX));
    const recorded = only(diagnostics.attempts());
    expect(recorded.outcome.kind).toBe("reading");
    expect(recorded.appStoppedWaitingAfterMs).toBe(-400);
    expect(say("debug.diag.stoppedWaiting", { attempt: recorded })).toBe(
      "The app's own time ran out before this call began: it had stopped waiting 400 ms earlier, and said the device could not find its position.",
    );
  });

  it("is not marked when an earlier choice ends, only by its own", async () => {
    const { diagnostics } = setUp();
    const handed: ChoiceHandle[] = [];
    let finishOther: () => void = () => undefined;
    let finishOwn: () => void = () => undefined;
    const otherChoice = diagnostics.watchChoice(
      () =>
        new Promise<void>((resolve) => {
          finishOther = resolve;
        }),
    );
    const ownChoice = diagnostics.watchChoice((handle) => {
      handed.push(handle);
      return new Promise<void>((resolve) => {
        finishOwn = resolve;
      });
    });
    const [own] = handed;
    if (own === undefined) {
      throw new Error("the choice was not handed its handle");
    }
    const attempt = diagnostics.begin(REQUEST, own);
    void attempt.track(new Promise<FixShape>(() => undefined));
    finishOther();
    await otherChoice;
    expect(only(diagnostics.attempts()).appStoppedWaitingAfterMs).toBeNull();
    finishOwn();
    await ownChoice;
    expect(only(diagnostics.attempts()).appStoppedWaitingAfterMs).toBe(0);
  });

  it("is not marked as no longer waited for when it ended in time", async () => {
    const { diagnostics } = setUp();
    await diagnostics.watchChoice(async (choice) => {
      const attempt = diagnostics.begin(REQUEST, choice);
      await attempt.track(Promise.resolve(FIX));
      return "position";
    });
    const recorded = only(diagnostics.attempts());
    expect(recorded.appStoppedWaitingAfterMs).toBeNull();
    expect(say("debug.diag.stoppedWaiting", { attempt: recorded })).toBe("");
  });

  it("words what was asked, and what the library said beside it", () => {
    const { diagnostics } = setUp();
    const attempt = diagnostics.begin(REQUEST, null);
    attempt.noteContext("permission", {
      kind: "read",
      value: recordPermission({
        status: "granted",
        granted: true,
        canAskAgain: true,
        android: { accuracy: "coarse" },
      }),
    });
    attempt.noteContext("providers", {
      kind: "read",
      value: recordProviders({
        locationServicesEnabled: true,
        backgroundModeEnabled: true,
        gpsAvailable: true,
        networkAvailable: false,
        passiveAvailable: true,
      }),
    });
    attempt.noteContext("servicesEnabled", {
      kind: "failed",
      code: null,
      message: "Made-up failure",
    });
    attempt.noteContext("lastKnown", { kind: "read", value: null });
    const recorded = only(diagnostics.attempts());
    expect(say("debug.diag.asked", { attempt: recorded })).toBe(
      "Asked: getCurrentPositionAsync, accuracy Balanced (the library's value 3), chosen by the app's rule: the usual setting, settings dialog may show: no. Time allowed: the app waits 10.0 s for the permission check and the reading together; the call itself is given no limit.",
    );
    expect(say("debug.diag.permission", { attempt: recorded })).toBe(
      "Permission: granted, granted: yes, can ask again: yes; Android precise or approximate: coarse",
    );
    expect(say("debug.diag.providers", { attempt: recorded })).toBe(
      "Providers: location services on: yes; gps: yes; network: no; passive: yes; background mode: yes",
    );
    expect(say("debug.diag.services", { attempt: recorded })).toBe(
      'Location services enabled: failed: "Made-up failure"',
    );
    expect(say("debug.diag.lastKnown", { attempt: recorded })).toBe(
      "Last known position: none",
    );
  });

  it("words why the accuracy was asked, and the provider report with its time", () => {
    const { diagnostics } = setUp();
    diagnostics.begin(REQUEST, null);
    expect(
      say("debug.diag.providerReport", {
        attempt: only(diagnostics.attempts()),
      }),
    ).toBe(
      "Provider report before the reading: took 12 ms; network: yes; gps: yes",
    );
    const networkOff = setUp().diagnostics;
    networkOff.begin(
      {
        ...REQUEST,
        accuracy: "high",
        chosenBy: "networkOff",
        accuracyValue: "4",
        providerReport: { kind: "timedOut", tookMs: 1_000 },
      },
      null,
    );
    const recorded = only(networkOff.attempts());
    expect(say("debug.diag.asked", { attempt: recorded })).toMatch(
      /^Asked: getCurrentPositionAsync, accuracy High \(the library's value 4\), chosen by the app's rule: network location off and gps on, /u,
    );
    expect(say("debug.diag.providerReport", { attempt: recorded })).toBe(
      "Provider report before the reading: no answer within 1.0 s",
    );
  });

  it("says on the web which lines do not apply there", () => {
    const { diagnostics } = setUp("web");
    const attempt = diagnostics.begin(REQUEST, null);
    attempt.noteContext("providers", {
      kind: "read",
      value: recordProviders({ locationServicesEnabled: true }),
    });
    attempt.noteContext("permission", {
      kind: "read",
      value: recordPermission({
        status: "granted",
        granted: true,
        canAskAgain: true,
      }),
    });
    const recorded = only(diagnostics.attempts());
    expect(say("debug.diag.providers", { attempt: recorded })).toBe(
      "Providers: location services on: yes; gps: does not apply on the web; network: does not apply on the web; passive: does not apply on the web; background mode: does not apply on the web",
    );
    expect(say("debug.diag.permission", { attempt: recorded })).toMatch(
      /Android precise or approximate: does not apply on the web$/u,
    );
    expect(say("debug.diag.asked", { attempt: recorded })).toMatch(
      /settings dialog may show: no \(does not apply on the web\)/u,
    );
  });
});

describe("the record", () => {
  it(`keeps the newest ${String(ATTEMPT_LIMIT)} attempts, newest first`, () => {
    const { diagnostics } = setUp();
    for (let i = 0; i < ATTEMPT_LIMIT + 3; i += 1) {
      diagnostics.begin(REQUEST, null);
    }
    const ids = diagnostics.attempts().map((attempt) => attempt.id);
    expect(ids).toHaveLength(ATTEMPT_LIMIT);
    expect(ids[0]).toBe(ATTEMPT_LIMIT + 3);
    expect(ids).toEqual([...ids].sort((a, b) => b - a));
  });

  it("logs each attempt with no coordinates, of the reading or of the last known position", async () => {
    const { diagnostics, lines } = setUp();
    const attempt = diagnostics.begin(REQUEST, null);
    attempt.noteContext("lastKnown", {
      kind: "read",
      value: {
        position: { lat: 10.123456789, lng: -20.5 },
        accuracyM: 5,
        ageMs: 1,
        isMocked: null,
      },
    });
    await attempt.track(Promise.resolve(FIX));
    const ended = lines.find(
      (line) => line.message === "device position attempt ended",
    );
    expect(ended).toBeDefined();
    const written = JSON.stringify(lines);
    expect(written).not.toMatch(/10\.12|-20\.5|"lat"|"lng"|latitude/u);
    expect(JSON.stringify(ended)).toMatch(/"accuracyM":12\.34/u);
    expect(
      JSON.stringify(loggableAttempt(only(diagnostics.attempts()))),
    ).not.toMatch(/"position"/u);
  });
});

describe("a reading set aside as too rough", () => {
  it("is shown with its figure, the limit and what the person is told", async () => {
    const { diagnostics } = setUp();
    const attempt = diagnostics.begin(REQUEST, null);
    await attempt.track(
      Promise.resolve({ ...FIX, coords: { ...FIX.coords, accuracy: 800 } }),
    );
    expect(
      say("debug.diag.setAside", { attempt: only(diagnostics.attempts()) }),
    ).toBe("");
    attempt.noteContext("setAside", { verdict: "tooRough", maxErrorM: 500 });
    expect(
      say("debug.diag.setAside", { attempt: only(diagnostics.attempts()) }),
    ).toBe(
      "Set aside as too rough: its accuracy, 800.0 m, is over the app's limit of 500 m, so it was not reported.",
    );
    attempt.noteContext("setAside", {
      verdict: "needsPrecise",
      maxErrorM: 500,
    });
    expect(
      say("debug.diag.setAside", { attempt: only(diagnostics.attempts()) }),
    ).toMatch(
      /, and the phone allows only an approximate position, so it was not reported\.$/u,
    );
  });
});

describe("browserCheckRecorder", () => {
  const choice: ChoiceHandle = { id: 1, endedAtMs: () => null };

  it("records a browser's ask: what the Permissions API said, the call made, and its error", () => {
    const { diagnostics, lines } = setUp("web");
    const ended = browserCheckRecorder(diagnostics, choice, () => 1_000)("ask");
    expect(only(diagnostics.attempts()).outcome).toEqual({ kind: "waiting" });
    ended({
      answer: "refused",
      permissionsApi: { kind: "state", state: "prompt" },
      isBrowserCallMade: true,
      hadReadOnPage: false,
      fix: null,
      error: { code: "1", message: "User denied Geolocation" },
    });
    const attempt = only(diagnostics.attempts());
    expect(attempt.outcome).toEqual({
      kind: "error",
      code: "1",
      message: "User denied Geolocation",
    });
    const words = say("debug.diag.browser", {
      check: attempt.browser ?? fail(),
    });
    expect(words).toContain('the Permissions API said "prompt"');
    expect(words).toContain("the browser's own call made");
    expect(words).toContain('code 1, "User denied Geolocation"');
    expect(lines.length).toBeGreaterThan(0);
  });

  it("records a check without asking as no call, and an absent Permissions API", () => {
    const { diagnostics } = setUp("web");
    browserCheckRecorder(
      diagnostics,
      choice,
      () => 1_000,
    )("checkWithoutAsking")({
      answer: "refused",
      permissionsApi: { kind: "absent" },
      isBrowserCallMade: false,
      hadReadOnPage: false,
      fix: null,
      error: null,
    });
    const attempt = only(diagnostics.attempts());
    expect(attempt.outcome).toEqual({ kind: "notCalled" });
    const words = say("debug.diag.browser", {
      check: attempt.browser ?? fail(),
    });
    expect(words).toContain("absent in this browser");
    expect(words).toContain("call not made");
  });

  it("logs a browser's position without its coordinates", () => {
    const { diagnostics } = setUp("web");
    browserCheckRecorder(diagnostics, choice, () => 1_000)("ask")({
      answer: "granted",
      permissionsApi: { kind: "state", state: "denied" },
      isBrowserCallMade: true,
      hadReadOnPage: false,
      fix: FIX,
      error: null,
    });
    const logged = JSON.stringify(
      loggableAttempt(only(diagnostics.attempts())),
    );
    expect(logged).not.toContain("10.123456789");
    expect(logged).not.toContain("-20.5");
  });
});

function fail(): never {
  throw new Error("no browser check was recorded");
}
