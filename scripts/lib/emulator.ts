/**
 * Opening this checkout's app in Expo Go on one Android emulator, chosen by its
 * serial, with `adb` from the SDK that `ANDROID_HOME` names.
 *
 * It opens a project the way Expo's own tool does on an Android device: `am
 * start` of Expo Go's home activity, then a VIEW intent for the project's
 * `exp://` address, with `adb reverse` for the dev server's port. It differs
 * where Expo's tool would reach beyond one emulator or discard anything: Expo's
 * tool reverses the port on every attached device, chooses a device itself
 * when none is named, and, run without a terminal, uninstalls an Expo Go whose
 * version it does not expect, which clears its data, then installs with
 * `install -r -d`, which may replace or downgrade. Here every command names
 * its serial with `-s`, nothing is uninstalled or cleared, and Expo Go is
 * installed only where it is absent, with a plain `install` that replaces
 * nothing.
 *
 * No `adb` command is neutral to the `adb` server: any of them starts one when
 * none runs, and a client of another version stops the running server and
 * starts its own, dropping every session's devices. So before any command but
 * `adb version`, which does not reach the server, the server is asked for its
 * version over TCP, as Expo's tool asks it, and the tool refuses unless it
 * answers with this `adb`'s version.
 *
 * The app's dev server port and the server port are reversed on that one
 * emulator, and the app is opened at `exp://127.0.0.1:<port>`: the manifest
 * then names `127.0.0.1`, so the app finds its server through the second
 * reverse. `10.0.2.2`, the emulator's alias for the host's loopback, answers
 * `adb shell` but not Expo Go: an app's traffic goes over the emulator's Wi-Fi
 * network, where a connection to it never completes. A reverse lasts until the
 * emulator or the adb server restarts, and points at this slot's ports.
 *
 * Expo Go is force-stopped on that emulator before the app is opened, which
 * clears no data: an open copy would otherwise be brought forward with the code
 * it last loaded. Its home is started with `am start -W`, which waits until it
 * is up, since a VIEW sent while it starts cold is lost.
 *
 * The address carries the launch parameters Expo's own tool adds when no
 * terminal is attached, which keep Expo Go's floating developer button and its
 * developer menu introduction off; the button would otherwise sit over the
 * app's top-right corner.
 *
 * It never starts or stops an emulator, and acts on nothing that is not an
 * emulator: a phone attached over USB is a person's own (`docs/PARALLEL.md`,
 * which also holds the limit on how many emulators this machine runs).
 *
 * Owns: the refusals and the order of the `adb` commands.
 * Delegates: running `adb`, to the `AdbRunner` it is handed.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createConnection } from "node:net";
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

/** How long an `adb` command may take before the tool gives up on it. */
const ADB_LIMIT_MS = 30_000;
/** How long an install may take: Expo Go's APK is over 200 MB. */
const ADB_INSTALL_LIMIT_MS = 300_000;
const DEFAULT_ADB_PORT = 5037;
/** How long the adb server may take to say its version. */
const ADB_SERVER_TIMEOUT_MS = 5000;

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

/**
 * The time limit on one `adb` command: five minutes for an install, thirty
 * seconds for anything else, so a hung `adb` server cannot hang the tool.
 */
export function adbLimitMs(args: readonly string[]): number {
  return args.includes("install") ? ADB_INSTALL_LIMIT_MS : ADB_LIMIT_MS;
}

/**
 * The real runner: `adb` at `adbPath`, with its output read as text, each
 * command ended when it passes its time limit.
 */
export function realAdb(
  adbPath: string,
  limitFor: (args: readonly string[]) => number = adbLimitMs,
): AdbRunner {
  return (args) => {
    const limitMs = limitFor(args);
    const result = spawnSync(adbPath, args, {
      encoding: "utf8",
      timeout: limitMs,
      windowsHide: true,
    });
    const stdout = typeof result.stdout === "string" ? result.stdout : "";
    const stderr = typeof result.stderr === "string" ? result.stderr : "";
    const { error } = result;
    if (error !== undefined) {
      return {
        status: null,
        stdout,
        stderr:
          "code" in error && error.code === "ETIMEDOUT"
            ? `${stderr}adb gave no answer within ${String(limitMs / 1000)} s`
            : `adb could not be run: ${error.message}`,
      };
    }
    return { status: result.status, stdout, stderr };
  };
}

/** Where the `adb` server is asked. */
export interface AdbEndpoint {
  readonly host: string;
  readonly port: number;
}

/**
 * The `adb` server's address on this machine: `ANDROID_ADB_SERVER_PORT`, or
 * the default port, on `127.0.0.1`.
 *
 * @throws ToolError when the environment points `adb` at a server this tool
 *   does not ask (`ADB_SERVER_SOCKET`, `ANDROID_ADB_SERVER_ADDRESS`), or the
 *   port is not a port.
 */
export function adbEndpoint(
  env: Readonly<Record<string, string | undefined>>,
): AdbEndpoint {
  for (const name of ["ADB_SERVER_SOCKET", "ANDROID_ADB_SERVER_ADDRESS"]) {
    const value = env[name];
    if (value !== undefined && value !== "") {
      throw new ToolError(
        `${name} is set (${value}), which points adb at a server this tool does not ask before using it. Unset it for this command. Nothing was started.`,
      );
    }
  }
  const raw = env["ANDROID_ADB_SERVER_PORT"];
  if (raw === undefined || raw === "") {
    return { host: "127.0.0.1", port: DEFAULT_ADB_PORT };
  }
  const port = Number(raw);
  if (!/^[0-9]+$/u.test(raw) || port < 1 || port > 65_535) {
    throw new ToolError(
      `ANDROID_ADB_SERVER_PORT is ${raw}, not a port. Nothing was started.`,
    );
  }
  return { host: "127.0.0.1", port };
}

/**
 * What the `adb` server said when asked its version: its version, nothing
 * (`refused`: no server listens), no answer (`silent`), or something else.
 */
export type AdbServerAnswer =
  | { readonly kind: "version"; readonly version: number }
  | { readonly kind: "refused" }
  | { readonly kind: "silent" }
  | { readonly kind: "other"; readonly detail: string };

/** Reads one `host:version` reply, or null while it is incomplete. */
function parseVersionReply(reply: Buffer): AdbServerAnswer | null {
  if (reply.length < 8) {
    return null;
  }
  const status = reply.subarray(0, 4).toString("ascii");
  const lengthText = reply.subarray(4, 8).toString("ascii");
  if (
    (status !== "OKAY" && status !== "FAIL") ||
    !/^[0-9a-f]{4}$/iu.test(lengthText)
  ) {
    return { kind: "other", detail: "a reply that is not adb's" };
  }
  const length = Number.parseInt(lengthText, 16);
  if (reply.length < 8 + length) {
    return null;
  }
  const payload = reply.subarray(8, 8 + length).toString("utf8");
  if (status === "FAIL") {
    return { kind: "other", detail: `a failure: ${payload}` };
  }
  return /^[0-9a-f]+$/iu.test(payload)
    ? { kind: "version", version: Number.parseInt(payload, 16) }
    : { kind: "other", detail: "a version that is not a number" };
}

/**
 * Asks the `adb` server for its version over TCP, as Expo's tool does
 * (`host:version`), without running `adb`, so nothing is started or restarted.
 */
export function askAdbServer(
  endpoint: AdbEndpoint,
  timeoutMs: number = ADB_SERVER_TIMEOUT_MS,
): Promise<AdbServerAnswer> {
  return new Promise((resolve) => {
    const socket = createConnection({
      host: endpoint.host,
      port: endpoint.port,
    });
    let reply = Buffer.alloc(0);
    let connected = false;
    const finish = (answer: AdbServerAnswer) => {
      socket.destroy();
      resolve(answer);
    };
    socket.setTimeout(timeoutMs, () => {
      finish(connected ? { kind: "silent" } : { kind: "refused" });
    });
    socket.once("connect", () => {
      connected = true;
      const request = "host:version";
      socket.write(`${request.length.toString(16).padStart(4, "0")}${request}`);
    });
    socket.on("data", (chunk: Buffer) => {
      reply = Buffer.concat([reply, chunk]);
      const answer = parseVersionReply(reply);
      if (answer !== null) {
        finish(answer);
      }
    });
    socket.once("error", (error: NodeJS.ErrnoException) => {
      finish(
        error.code === "ECONNREFUSED"
          ? { kind: "refused" }
          : { kind: "other", detail: error.message },
      );
    });
    socket.once("close", () => {
      finish(connected ? { kind: "silent" } : { kind: "refused" });
    });
  });
}

/**
 * The server version this `adb` speaks, from `adb version`, which does not
 * reach the server.
 *
 * @throws ToolError when its output does not name one.
 */
function adbClientVersion(adb: AdbRunner): number {
  const result = adb(["version"]);
  const match = /Android Debug Bridge version \d+\.\d+\.(\d+)/u.exec(
    result.stdout,
  );
  if (result.status !== 0 || match?.[1] === undefined) {
    throw new ToolError(
      `adb version did not say its version: ${output(result)}. Nothing was started.`,
    );
  }
  return Number(match[1]);
}

/**
 * Refuses unless the server answered with the version this `adb` speaks.
 *
 * @throws ToolError naming what was found and what a person can do.
 */
function requireMatchingServer(
  answer: AdbServerAnswer,
  clientVersion: number,
  endpoint: AdbEndpoint,
): void {
  const at = `${endpoint.host}:${String(endpoint.port)}`;
  if (answer.kind === "refused") {
    throw new ToolError(
      `No adb server answers at ${at}. Any adb command would start one, which the tools never do: the adb server is shared. Tell the lead, who starts it. Nothing was started.`,
    );
  }
  if (answer.kind === "silent") {
    throw new ToolError(
      `The adb server at ${at} accepts connections but does not answer. It may be busy or stuck; it belongs to whoever started it, and it is not restarted from here. Ask its owner, or a person, to deal with it. Nothing was started.`,
    );
  }
  if (answer.kind === "other") {
    throw new ToolError(
      `What answers at ${at} gave ${answer.detail}, not an adb server's version. Nothing was started.`,
    );
  }
  if (answer.version !== clientVersion) {
    throw new ToolError(
      `The adb server at ${at} is version ${String(answer.version)} and this adb is version ${String(clientVersion)}: any adb command from here would stop that server and start its own, dropping every session's devices. Use the adb the server came from (the same ANDROID_HOME), or ask a person. Nothing was started.`,
    );
  }
}

/**
 * Why the `adb` server cannot be used safely now, or null when it answers
 * with this `adb`'s version; asked over TCP, without running `adb` against it.
 */
export async function adbServerProblem(
  adb: AdbRunner,
  env: Readonly<Record<string, string | undefined>>,
  askServer: (endpoint: AdbEndpoint) => Promise<AdbServerAnswer>,
): Promise<string | null> {
  try {
    const endpoint = adbEndpoint(env);
    requireMatchingServer(
      await askServer(endpoint),
      adbClientVersion(adb),
      endpoint,
    );
    return null;
  } catch (error) {
    if (error instanceof ToolError) {
      const message = error.message.replace(/ Nothing was started\.$/u, "");
      return `${message.charAt(0).toLowerCase()}${message.slice(1)}`;
    }
    throw error;
  }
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
  const said = `${result.stdout}\n${result.stderr}`;
  return result.status !== 0 || /^Error\b|Exception|^Failure \[/mu.test(said);
}

function output(result: AdbResult): string {
  const text = `${result.stdout}\n${result.stderr}`.trim();
  return text === "" ? `exit code ${String(result.status)}` : text;
}

/** Whether Expo Go is installed on the emulator. */
function hasExpoGo(serial: string, adb: AdbRunner): boolean {
  const result = adb([
    "-s",
    serial,
    "shell",
    "pm",
    "list",
    "packages",
    EXPO_GO_PACKAGE,
  ]);
  if (result.status !== 0) {
    throw new ToolError(
      `Could not ask ${serial} whether Expo Go is installed: ${output(result)}. Nothing was started.`,
    );
  }
  return result.stdout
    .split(/\r?\n/u)
    .some((line) => line.trim() === `package:${EXPO_GO_PACKAGE}`);
}

/** An emulator the app may be opened on, and whether Expo Go is on it. */
export interface EmulatorTarget {
  readonly serial: string;
  readonly hasExpoGo: boolean;
}

/**
 * Checks that `serial` is a running, booted emulator with Expo Go, or an APK
 * to install it from, before anything is started.
 *
 * @throws ToolError when `adb devices` fails, when the serial is not listed,
 *   is not an emulator, is not ready or has not finished booting, or when
 *   Expo Go is missing and no APK file is given.
 */
export function checkEmulator(
  serial: string,
  expoGoApk: string | null,
  adb: AdbRunner,
  exists: (path: string) => boolean = existsSync,
): EmulatorTarget {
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
  const booted = adb(["-s", serial, "shell", "getprop", "sys.boot_completed"]);
  if (booted.status !== 0 || booted.stdout.trim() !== "1") {
    throw new ToolError(
      `${serial} has not finished booting (sys.boot_completed is not 1), so its package manager may not answer yet. Wait and try again. Nothing was started.`,
    );
  }
  const present = hasExpoGo(serial, adb);
  if (!present) {
    if (expoGoApk === null) {
      throw new ToolError(
        `Expo Go is not installed on ${serial}. Give its APK: npm run dev:start -- --emulator ${serial} --expo-go-apk <file> (docs/PHONES.md says where Expo's tool gets it). Nothing was started.`,
      );
    }
    if (!exists(expoGoApk)) {
      throw new ToolError(
        `There is no file at ${expoGoApk}. Nothing was started.`,
      );
    }
  }
  return { serial, hasExpoGo: present };
}

/** What preparing an emulator reaches the system through, so a test can replace it. */
export interface PrepareInput {
  readonly serial: string;
  readonly expoGoApk: string | null;
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly exists: (path: string) => boolean;
  /** The runner for `adb` at a path. */
  readonly adbAt: (adbPath: string) => AdbRunner;
  readonly askServer: (endpoint: AdbEndpoint) => Promise<AdbServerAnswer>;
}

/** An emulator ready to have the app opened on it, and the `adb` to do it with. */
export interface PreparedEmulator extends EmulatorTarget {
  readonly adb: AdbRunner;
  /** The path of that `adb`, kept with what is opened, for the stop. */
  readonly adbPath: string;
}

/**
 * Finds `adb`, checks the `adb` server answers with its version, and checks
 * the emulator, all before anything is started.
 *
 * @throws ToolError as `findAdb`, `adbEndpoint` and `checkEmulator` do, and
 *   when the server does not answer with this `adb`'s version.
 */
export async function prepareEmulator(
  input: PrepareInput,
): Promise<PreparedEmulator> {
  const adbPath = findAdb(input.env, input.exists);
  const adb = input.adbAt(adbPath);
  const endpoint = adbEndpoint(input.env);
  const clientVersion = adbClientVersion(adb);
  requireMatchingServer(
    await input.askServer(endpoint),
    clientVersion,
    endpoint,
  );
  return {
    ...checkEmulator(input.serial, input.expoGoApk, adb, input.exists),
    adb,
    adbPath,
  };
}

/** What opening the app needs. */
export interface OpenInput {
  readonly target: EmulatorTarget;
  /** The app's dev server port, this slot's. */
  readonly appPort: number;
  /** The server's port, this slot's. */
  readonly serverPort: number;
  /** The Expo Go APK to install when the target has none. */
  readonly expoGoApk: string | null;
  readonly adb: AdbRunner;
  readonly log: (line: string) => void;
}

/** The installed Expo Go's version, or null when `dumpsys` does not say. */
function expoGoVersion(input: OpenInput): string | null {
  const result = input.adb([
    "-s",
    input.target.serial,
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
      `${what} on ${input.target.serial} failed: ${output(result)}. The services are left running.`,
    );
  }
}

/**
 * Opens the app in Expo Go on the emulator, installing Expo Go first from the
 * APK when the target has none, and returns the address it opened.
 *
 * @throws ToolError when an `adb` command fails, or Expo Go is still missing
 *   after the install.
 */
export function openOnEmulator(input: OpenInput): string {
  const { serial } = input.target;
  if (!input.target.hasExpoGo) {
    if (input.expoGoApk === null) {
      throw new ToolError(
        `Expo Go is not installed on ${serial} and no APK was given. The services are left running; nothing was opened.`,
      );
    }
    run(
      input,
      ["-s", serial, "install", input.expoGoApk],
      "Installing Expo Go",
    );
    if (!hasExpoGo(serial, input.adb)) {
      throw new ToolError(
        `Expo Go is still not installed on ${serial} after installing ${input.expoGoApk}. The services are left running; nothing was opened.`,
      );
    }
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
  // An open copy of the project is brought forward, not reloaded, with the
  // code it last loaded; stopping Expo Go first loads this checkout's bundle.
  // It clears no data.
  run(
    input,
    ["-s", serial, "shell", "am", "force-stop", EXPO_GO_PACKAGE],
    "Closing Expo Go",
  );
  run(
    input,
    [
      "-s",
      serial,
      "shell",
      "am",
      "start",
      // Waits until Expo Go is up: a VIEW sent while it starts cold is lost.
      "-W",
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
