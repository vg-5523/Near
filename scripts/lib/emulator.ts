/**
 * Opening this checkout's app in Expo Go on one Android emulator, chosen by its
 * serial, with `adb` from the SDK that `ANDROID_HOME` names.
 *
 * It uses the same `adb` commands Expo's own tool does to open a project on an
 * Android device (`am start` of Expo Go's home activity, then a VIEW intent
 * for the project's `exp://` address, and `adb install -r -d` for an APK), and
 * not Expo's tool itself: that one reverses the dev server's port on every
 * attached device, chooses a device itself when none is named, and, run without
 * a terminal, uninstalls an Expo Go whose version it does not expect, which
 * clears its data. Here every command names its serial with `-s`, and nothing
 * is uninstalled or cleared.
 *
 * The app's dev server port and the server port are reversed on that one
 * emulator (`adb -s <serial> reverse`), and the app is opened at
 * `exp://127.0.0.1:<port>`: the manifest then names `127.0.0.1`, so the app
 * finds its server through the second reverse. `10.0.2.2`, the emulator's
 * alias for the host's loopback, answers `adb shell` but not Expo Go: an
 * app's traffic goes over the emulator's Wi-Fi network, where a connection to
 * it never completes. A reverse lasts until the emulator or the adb server
 * restarts, and points at this slot's ports.
 *
 * The address carries the launch parameters Expo's own tool adds when no
 * terminal is attached, which keep Expo Go's floating developer button and
 * its developer menu introduction off; the button would otherwise sit over
 * the app's top-right corner.
 *
 * It never starts or stops an emulator, never runs `adb kill-server`, and acts
 * on nothing that is not an emulator: a phone attached over USB is a person's
 * own (`docs/PARALLEL.md`).
 *
 * Owns: the refusals, the emulator limit and the order of the `adb` commands.
 * Delegates: running `adb`, to the `AdbRunner` it is handed.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { ToolError } from "./git.ts";

/** Expo Go's application id on Android, as Expo's tool names it. */
export const EXPO_GO_PACKAGE = "host.exp.exponent";

/**
 * The launch parameters Expo's tool adds to the address when no terminal is
 * attached (`NO_DEV_MENU_LAUNCH_QUERY` in `@expo/cli`'s `UrlCreator`).
 */
export const NO_DEV_MENU_QUERY =
  "__expo_disable_fab=1&__expo_disable_auto_launch=1&__expo_disable_onboarding=1";

/** The most emulators this machine runs at once (`docs/PARALLEL.md`). */
export const MAX_EMULATORS = 2;

const ADB_TIMEOUT_MS = 120_000;

/** What one `adb` call gave. `status` is null when it did not run to an end. */
export interface AdbResult {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/** Runs `adb` with these arguments and waits for it. */
export type AdbRunner = (args: readonly string[]) => AdbResult;

/** One line of `adb devices`. */
export interface AdbDevice {
  readonly serial: string;
  /** `device` when usable; otherwise `offline`, `unauthorized` and the like. */
  readonly state: string;
}

/**
 * The path of `adb` in the SDK that `ANDROID_HOME` names.
 *
 * @throws ToolError when `ANDROID_HOME` is not set, or names a folder with no
 *   `adb` in `platform-tools`.
 */
export function findAdb(
  env: Readonly<Record<string, string | undefined>>,
  exists: (path: string) => boolean = existsSync,
  platform: NodeJS.Platform = process.platform,
): string {
  const home = env["ANDROID_HOME"];
  if (home === undefined || home.trim() === "") {
    const localAppData = env["LOCALAPPDATA"];
    let seen = "";
    if (localAppData !== undefined && localAppData !== "") {
      const usual = join(localAppData, "Android", "Sdk");
      const usualAdb = join(
        usual,
        "platform-tools",
        platform === "win32" ? "adb.exe" : "adb",
      );
      seen = exists(usualAdb)
        ? ` An SDK is at ${usual}, where Android Studio puts it, but this program does not see ANDROID_HOME: a terminal or session started before the variable was set keeps the old environment. Open a new one, or give it for this command (PowerShell: $env:ANDROID_HOME = "${usual}").`
        : ` There is no adb at ${usualAdb} either, where Android Studio puts the SDK.`;
    }
    throw new ToolError(
      `ANDROID_HOME is not set in this program's environment, so the Android SDK cannot be found; the tool looks only there, and does not use an SDK it was not given.${seen} docs/ANDROID-SETUP.md has the steps. Nothing was started.`,
    );
  }
  const adb = join(
    home,
    "platform-tools",
    platform === "win32" ? "adb.exe" : "adb",
  );
  if (!exists(adb)) {
    throw new ToolError(
      `ANDROID_HOME is ${home}, but there is no adb at ${adb}. Install "Android SDK Platform-Tools" in Android Studio's SDK Manager (docs/ANDROID-SETUP.md, step 3). Nothing was started.`,
    );
  }
  return adb;
}

/** The real runner: `adb` at `adbPath`, with its output read as text. */
export function realAdb(adbPath: string): AdbRunner {
  return (args) => {
    const result = spawnSync(adbPath, args, {
      encoding: "utf8",
      timeout: ADB_TIMEOUT_MS,
      windowsHide: true,
    });
    return {
      status: result.status,
      stdout: result.stdout,
      stderr:
        result.error === undefined
          ? result.stderr
          : `${result.stderr}${result.error.message}`,
    };
  };
}

/** The devices `adb devices` lists. */
export function parseDevices(stdout: string): AdbDevice[] {
  return stdout
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("List of devices"))
    .filter((line) => !line.startsWith("*"))
    .map((line) => {
      const [serial = "", state = ""] = line.split(/\s+/u);
      return { serial, state };
    })
    .filter(({ serial }) => serial !== "");
}

/** Whether a serial is an emulator's, as `adb` names emulators on this machine. */
export function isEmulatorSerial(serial: string): boolean {
  return /^emulator-[0-9]+$/u.test(serial);
}

function failed(result: AdbResult): boolean {
  return (
    result.status !== 0 ||
    /^Error\b|Exception/mu.test(result.stdout) ||
    /^Error\b|Exception/mu.test(result.stderr)
  );
}

function output(result: AdbResult): string {
  const text = `${result.stdout}\n${result.stderr}`.trim();
  return text === "" ? `exit code ${String(result.status)}` : text;
}

/**
 * Checks that `serial` is a running emulator this tool may open the app on,
 * before anything is started.
 *
 * @throws ToolError when `adb devices` fails, when the serial is not listed,
 *   is not an emulator, is not ready, or when more emulators run than the limit.
 */
export function checkEmulator(serial: string, adb: AdbRunner): AdbDevice {
  const listed = adb(["devices"]);
  if (listed.status !== 0) {
    throw new ToolError(
      `adb devices failed, so it is not known which emulators run: ${output(listed)}. Nothing was started.`,
    );
  }
  const devices = parseDevices(listed.stdout);
  const emulators = devices.filter((d) => isEmulatorSerial(d.serial));
  const named =
    emulators.length === 0
      ? "none"
      : emulators.map((d) => `${d.serial} (${d.state})`).join(", ");
  const device = devices.find((d) => d.serial === serial);
  if (device === undefined) {
    throw new ToolError(
      `No running device has the serial ${serial}. Running emulators: ${named}. This tool starts no emulator: start it, or ask the lead for a serial. Nothing was started.`,
    );
  }
  if (!isEmulatorSerial(serial)) {
    throw new ToolError(
      `${serial} is not an emulator: it may be a person's phone, which an agent never installs on or opens apps on. Name an emulator's serial (emulator-NNNN). Running emulators: ${named}. Nothing was started.`,
    );
  }
  if (device.state !== "device") {
    throw new ToolError(
      `${serial} is ${device.state}, not ready. Wait for it to finish starting and try again. Nothing was started.`,
    );
  }
  if (emulators.length > MAX_EMULATORS) {
    throw new ToolError(
      `${String(emulators.length)} emulators are running (${named}), above this machine's limit of ${String(MAX_EMULATORS)} (docs/PARALLEL.md). This tool stops none of them; tell the lead. Nothing was started.`,
    );
  }
  return device;
}

/** What opening the app needs. */
export interface OpenInput {
  readonly serial: string;
  /** The app's dev server port, this slot's. */
  readonly appPort: number;
  /** The server's port, this slot's. */
  readonly serverPort: number;
  /** An Expo Go APK to install when Expo Go is missing, or null. */
  readonly expoGoApk: string | null;
  readonly adb: AdbRunner;
  readonly log: (line: string) => void;
}

/** Whether Expo Go is installed on the emulator. */
function hasExpoGo(input: OpenInput): boolean {
  const result = input.adb([
    "-s",
    input.serial,
    "shell",
    "pm",
    "list",
    "packages",
    EXPO_GO_PACKAGE,
  ]);
  if (result.status !== 0) {
    throw new ToolError(
      `Could not ask ${input.serial} whether Expo Go is installed: ${output(result)}. Nothing was opened.`,
    );
  }
  return result.stdout
    .split(/\r?\n/u)
    .some((line) => line.trim() === `package:${EXPO_GO_PACKAGE}`);
}

/** The installed Expo Go's version, or null when `dumpsys` does not say. */
function expoGoVersion(input: OpenInput): string | null {
  const result = input.adb([
    "-s",
    input.serial,
    "shell",
    "dumpsys",
    "package",
    EXPO_GO_PACKAGE,
  ]);
  const match = /versionName=(\S+)/u.exec(result.stdout);
  return result.status === 0 && match?.[1] !== undefined ? match[1] : null;
}

function run(input: OpenInput, args: readonly string[], what: string): void {
  input.log(`adb ${args.join(" ")}`);
  const result = input.adb(args);
  if (failed(result)) {
    throw new ToolError(
      `${what} on ${input.serial} failed: ${output(result)}. The services are left running.`,
    );
  }
}

/**
 * Opens the app in Expo Go on the emulator, installing Expo Go first from the
 * APK given when it is missing, and returns the address it opened.
 *
 * @throws ToolError when Expo Go is missing and no APK is given, or when an
 *   `adb` command fails.
 */
export function openOnEmulator(input: OpenInput): string {
  const { serial } = input;
  if (!hasExpoGo(input)) {
    if (input.expoGoApk === null) {
      throw new ToolError(
        `Expo Go is not installed on ${serial}. Install it once from Google Play inside the emulator, or give its APK: npm run dev:start -- --emulator ${serial} --expo-go-apk <file>. The services are left running; nothing was opened.`,
      );
    }
    if (!existsSync(input.expoGoApk)) {
      throw new ToolError(
        `There is no file at ${input.expoGoApk}. The services are left running; nothing was opened.`,
      );
    }
    run(
      input,
      ["-s", serial, "install", "-r", "-d", input.expoGoApk],
      "Installing Expo Go",
    );
  }
  input.log(
    `${serial}: Expo Go ${expoGoVersion(input) ?? "(version not read)"} is installed`,
  );
  for (const port of [input.appPort, input.serverPort]) {
    run(
      input,
      ["-s", serial, "reverse", `tcp:${String(port)}`, `tcp:${String(port)}`],
      `Reversing port ${String(port)}`,
    );
  }
  const url = `exp://127.0.0.1:${String(input.appPort)}?${NO_DEV_MENU_QUERY}`;
  run(
    input,
    [
      "-s",
      serial,
      "shell",
      "am",
      "start",
      "-n",
      `${EXPO_GO_PACKAGE}/.experience.HomeActivity`,
    ],
    "Starting Expo Go",
  );
  run(
    input,
    [
      "-s",
      serial,
      "shell",
      "am",
      "start",
      "-a",
      "android.intent.action.VIEW",
      "-d",
      // The device's shell reads this line: quoted, so `&` stays in the address.
      `'${url}'`,
    ],
    "Opening the app",
  );
  return url;
}
