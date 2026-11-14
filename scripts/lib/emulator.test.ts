/**
 * Tests of opening the app on an emulator: the refusals and the `adb` commands,
 * against a made-up `adb` that records what it is asked and answers from a
 * script. No real `adb` runs.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  checkEmulator,
  findAdb,
  openOnEmulator,
  parseDevices,
  type AdbResult,
  type AdbRunner,
} from "./emulator.ts";

let folder: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "emulator-test-"));
});

afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
});

const ok = (stdout = ""): AdbResult => ({ status: 0, stdout, stderr: "" });

/**
 * A made-up `adb`: each call is recorded, and answered by the first rule whose
 * key the joined arguments start with, or by an empty success.
 */
function fakeAdb(rules: Readonly<Record<string, AdbResult>>): {
  readonly adb: AdbRunner;
  readonly calls: string[];
} {
  const calls: string[] = [];
  const adb: AdbRunner = (args) => {
    const joined = args.join(" ");
    calls.push(joined);
    const key = Object.keys(rules).find((k) => joined.startsWith(k));
    return key === undefined ? ok() : (rules[key] ?? ok());
  };
  return { adb, calls };
}

const DEVICES = [
  "List of devices attached",
  "emulator-5554\tdevice",
  "emulator-5556\toffline",
  "R58N12ABCDE\tdevice",
  "",
].join("\r\n");

describe("finding the SDK", () => {
  it("refuses when ANDROID_HOME is not set, saying where it looked", () => {
    expect(() => findAdb({}, () => true)).toThrow(
      /ANDROID_HOME is not set in this program's environment, so the Android SDK cannot be found; the tool looks only there.*docs\/ANDROID-SETUP\.md has the steps\. Nothing was started\./u,
    );
    expect(() => findAdb({ ANDROID_HOME: " " }, () => true)).toThrow(
      /ANDROID_HOME is not set/u,
    );
  });

  it("names an SDK at Android Studio's usual place that the program cannot see, and does not use it", () => {
    const env = { LOCALAPPDATA: "C:\\Users\\u\\AppData\\Local" };
    expect(() => findAdb(env, () => true, "win32")).toThrow(
      /An SDK is at C:\\Users\\u\\AppData\\Local.Android.Sdk, where Android Studio puts it, but this program does not see ANDROID_HOME/u,
    );
    expect(() => findAdb(env, () => false, "win32")).toThrow(
      /There is no adb at .*Android.Sdk.platform-tools.adb\.exe either/u,
    );
  });

  it("refuses when the SDK has no adb", () => {
    expect(() =>
      findAdb({ ANDROID_HOME: "C:\\Sdk" }, () => false, "win32"),
    ).toThrow(/there is no adb at C:\\Sdk.platform-tools.adb\.exe/u);
  });

  it("finds adb in platform-tools", () => {
    expect(findAdb({ ANDROID_HOME: "C:\\Sdk" }, () => true, "win32")).toBe(
      join("C:\\Sdk", "platform-tools", "adb.exe"),
    );
  });
});

describe("choosing the emulator", () => {
  it("reads adb's device list", () => {
    expect(parseDevices(DEVICES)).toEqual([
      { serial: "emulator-5554", state: "device" },
      { serial: "emulator-5556", state: "offline" },
      { serial: "R58N12ABCDE", state: "device" },
    ]);
    expect(
      parseDevices(
        "* daemon not running; starting now at tcp:5037\n* daemon started successfully\nList of devices attached\n\n",
      ),
    ).toEqual([]);
  });

  it("refuses a serial no running device has, and starts nothing", () => {
    const { adb, calls } = fakeAdb({ devices: ok(DEVICES) });
    expect(() => checkEmulator("emulator-5560", adb)).toThrow(
      /No running device has the serial emulator-5560\. Running emulators: emulator-5554 \(device\), emulator-5556 \(offline\)\. This tool starts no emulator/u,
    );
    expect(calls).toEqual(["devices"]);
  });

  it("refuses a device that is not an emulator", () => {
    const { adb } = fakeAdb({ devices: ok(DEVICES) });
    expect(() => checkEmulator("R58N12ABCDE", adb)).toThrow(
      /R58N12ABCDE is not an emulator: it may be a person's phone/u,
    );
  });

  it("refuses an emulator that is not ready", () => {
    const { adb } = fakeAdb({ devices: ok(DEVICES) });
    expect(() => checkEmulator("emulator-5556", adb)).toThrow(
      /emulator-5556 is offline, not ready/u,
    );
  });

  it("refuses when more emulators run than the machine's limit", () => {
    const three = [
      "List of devices attached",
      "emulator-5554\tdevice",
      "emulator-5556\tdevice",
      "emulator-5558\tdevice",
    ].join("\n");
    const { adb } = fakeAdb({ devices: ok(three) });
    expect(() => checkEmulator("emulator-5554", adb)).toThrow(
      /3 emulators are running .*above this machine's limit of 2/u,
    );
  });

  it("refuses when adb itself fails", () => {
    const { adb } = fakeAdb({
      devices: { status: 1, stdout: "", stderr: "cannot connect to daemon" },
    });
    expect(() => checkEmulator("emulator-5554", adb)).toThrow(
      /adb devices failed.*cannot connect to daemon/u,
    );
  });

  it("takes a ready emulator", () => {
    const { adb } = fakeAdb({ devices: ok(DEVICES) });
    expect(checkEmulator("emulator-5554", adb)).toEqual({
      serial: "emulator-5554",
      state: "device",
    });
  });
});

describe("opening the app", () => {
  const LISTED = ok("package:host.exp.exponent\n");
  const VERSION = ok("    versionName=58.0.4\n");

  const OPEN =
    "-s emulator-5554 shell am start -a android.intent.action.VIEW -d 'exp://127.0.0.1:8101?__expo_disable_fab=1&__expo_disable_auto_launch=1&__expo_disable_onboarding=1'";

  it("reverses the slot's two ports on that emulator alone and opens the app through its loopback, every command by serial", () => {
    const { adb, calls } = fakeAdb({
      "-s emulator-5554 shell pm list packages": LISTED,
      "-s emulator-5554 shell dumpsys": VERSION,
    });
    const lines: string[] = [];
    const url = openOnEmulator({
      serial: "emulator-5554",
      appPort: 8101,
      serverPort: 3101,
      expoGoApk: null,
      adb,
      log: (line) => lines.push(line),
    });
    expect(url).toBe(
      "exp://127.0.0.1:8101?__expo_disable_fab=1&__expo_disable_auto_launch=1&__expo_disable_onboarding=1",
    );
    expect(calls).toEqual([
      "-s emulator-5554 shell pm list packages host.exp.exponent",
      "-s emulator-5554 shell dumpsys package host.exp.exponent",
      "-s emulator-5554 reverse tcp:8101 tcp:8101",
      "-s emulator-5554 reverse tcp:3101 tcp:3101",
      "-s emulator-5554 shell am start -n host.exp.exponent/.experience.HomeActivity",
      OPEN,
    ]);
    expect(lines.join("\n")).toMatch(/Expo Go 58\.0\.4 is installed/u);
    expect(
      calls.some((c) =>
        /uninstall|--remove-all|kill-server|start-server|emu kill|pm clear/u.test(
          c,
        ),
      ),
    ).toBe(false);
  });

  it("stops before opening when a reverse fails", () => {
    const { adb, calls } = fakeAdb({
      "-s emulator-5554 shell pm list packages": LISTED,
      "-s emulator-5554 reverse tcp:3101": {
        status: 1,
        stdout: "",
        stderr: "adb: error: cannot bind listener",
      },
    });
    expect(() =>
      openOnEmulator({
        serial: "emulator-5554",
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: null,
        adb,
        log: () => undefined,
      }),
    ).toThrow(/Reversing port 3101 on emulator-5554 failed: adb: error/u);
    expect(calls.some((c) => c.includes("am start"))).toBe(false);
  });

  it("refuses when Expo Go is missing and no APK is given, opening nothing", () => {
    const { adb, calls } = fakeAdb({
      "-s emulator-5554 shell pm list packages": ok(""),
    });
    expect(() =>
      openOnEmulator({
        serial: "emulator-5554",
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: null,
        adb,
        log: () => undefined,
      }),
    ).toThrow(
      /Expo Go is not installed on emulator-5554\. Install it once from Google Play.*--expo-go-apk <file>/u,
    );
    expect(calls).toEqual([
      "-s emulator-5554 shell pm list packages host.exp.exponent",
    ]);
  });

  it("does not take a package whose name only starts with Expo Go's", () => {
    const { adb } = fakeAdb({
      "-s emulator-5554 shell pm list packages": ok(
        "package:host.exp.exponent.other\n",
      ),
    });
    expect(() =>
      openOnEmulator({
        serial: "emulator-5554",
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: null,
        adb,
        log: () => undefined,
      }),
    ).toThrow(/Expo Go is not installed/u);
  });

  it("installs Expo Go from the APK given, as Expo's tool does, then opens", () => {
    const apk = join(folder, "expo-go.apk");
    writeFileSync(apk, "not really an apk");
    const { adb, calls } = fakeAdb({
      "-s emulator-5554 shell pm list packages": ok(""),
      "-s emulator-5554 install": ok("Performing Streamed Install\nSuccess\n"),
    });
    openOnEmulator({
      serial: "emulator-5554",
      appPort: 8101,
      serverPort: 3101,
      expoGoApk: apk,
      adb,
      log: () => undefined,
    });
    expect(calls[1]).toBe(`-s emulator-5554 install -r -d ${apk}`);
    expect(calls.at(-1)).toBe(OPEN);
  });

  it("refuses an APK that is not there", () => {
    const { adb, calls } = fakeAdb({
      "-s emulator-5554 shell pm list packages": ok(""),
    });
    expect(() =>
      openOnEmulator({
        serial: "emulator-5554",
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: join(folder, "missing.apk"),
        adb,
        log: () => undefined,
      }),
    ).toThrow(/There is no file at/u);
    expect(calls.length).toBe(1);
  });

  it("fails when the activity manager reports an error with a zero exit", () => {
    const { adb } = fakeAdb({
      "-s emulator-5554 shell pm list packages": LISTED,
      "-s emulator-5554 shell am start -n": ok(
        "Error: Activity class {host.exp.exponent/.experience.HomeActivity} does not exist.\n",
      ),
    });
    expect(() =>
      openOnEmulator({
        serial: "emulator-5554",
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: null,
        adb,
        log: () => undefined,
      }),
    ).toThrow(
      /Starting Expo Go on emulator-5554 failed: Error: Activity class/u,
    );
  });
});
