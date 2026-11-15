/**
 * Tests of opening the app on an emulator: the refusals and the `adb` commands,
 * against a made-up `adb` that records what it is asked and answers from a
 * script, and a made-up `adb` server on a port the system picks. No real
 * `adb` runs.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  adbEndpoint,
  askAdbServer,
  realAdb,
  checkEmulator,
  findAdb,
  openOnEmulator,
  parseDevices,
  prepareEmulator,
  type AdbResult,
  type AdbRunner,
  type AdbServerAnswer,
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

const LISTED = ok("package:host.exp.exponent\n");
const BOOTED = ok("1\n");
const VERSION = ok("Android Debug Bridge version 1.0.41\nVersion 37.0.1\n");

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

/** A made-up `adb` server on a port the system picks, answering as `reply` says. */
async function fakeServer(
  reply: (request: string) => string | null,
): Promise<{ readonly server: Server; readonly port: number }> {
  const server = createServer((socket) => {
    socket.on("data", (chunk) => {
      const answer = reply(chunk.toString("utf8"));
      if (answer !== null) {
        socket.write(answer);
      }
    });
    socket.on("error", () => undefined);
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("The made-up server has no port.");
  }
  return { server, port: address.port };
}

async function closed(server: Server): Promise<void> {
  await new Promise((resolve) => server.close(resolve));
}

describe("asking the adb server, without starting or restarting it", () => {
  it("reads the endpoint from the environment, and refuses one it cannot ask", () => {
    expect(adbEndpoint({})).toEqual({ host: "127.0.0.1", port: 5037 });
    expect(adbEndpoint({ ANDROID_ADB_SERVER_PORT: "5038" })).toEqual({
      host: "127.0.0.1",
      port: 5038,
    });
    expect(() => adbEndpoint({ ADB_SERVER_SOCKET: "tcp:host:5037" })).toThrow(
      /ADB_SERVER_SOCKET is set/u,
    );
  });

  it("reads the version a server answers with, asked as Expo asks it", async () => {
    const asked: string[] = [];
    const { server, port } = await fakeServer((request) => {
      asked.push(request);
      return "OKAY00040029";
    });
    try {
      expect(await askAdbServer({ host: "127.0.0.1", port }, 2000)).toEqual({
        kind: "version",
        version: 41,
      });
      expect(asked).toEqual(["000chost:version"]);
    } finally {
      await closed(server);
    }
  });

  it("says when a listener never answers, and when nothing listens", async () => {
    const { server, port } = await fakeServer(() => null);
    try {
      expect(await askAdbServer({ host: "127.0.0.1", port }, 500)).toEqual({
        kind: "silent",
      });
    } finally {
      await closed(server);
    }
    expect(await askAdbServer({ host: "127.0.0.1", port }, 500)).toEqual({
      kind: "refused",
    });
  });

  it("refuses before any adb command but its own version when no server runs, when it does not answer, or when its version differs", async () => {
    const answers: readonly [AdbServerAnswer, RegExp][] = [
      [
        { kind: "refused" },
        /No adb server answers at 127\.0\.0\.1:5037\. Any adb command would start one, which the tools never do: the adb server is shared\. Tell the lead\. Nothing was started\./u,
      ],
      [
        { kind: "silent" },
        /The adb server at 127\.0\.0\.1:5037 accepts connections but does not answer.*it is not restarted from here.*Nothing was started\./u,
      ],
      [
        { kind: "version", version: 40 },
        /The adb server at 127\.0\.0\.1:5037 is version 40 and this adb is version 41: any adb command from here would stop that server and start its own.*Nothing was started\./u,
      ],
    ];
    for (const [answer, message] of answers) {
      const { adb, calls } = fakeAdb({ version: VERSION });
      await expect(
        prepareEmulator({
          serial: "emulator-5554",
          expoGoApk: null,
          env: { ANDROID_HOME: "C:\\Sdk" },
          exists: () => true,
          adbAt: () => adb,
          askServer: () => Promise.resolve(answer),
        }),
      ).rejects.toThrow(message);
      expect(calls).toEqual(["version"]);
    }
  });
});

describe("what the adb server says, read without running adb", () => {
  it("names a reply that is not adb's, a FAIL reply, a clean close and a reset", async () => {
    // A listener that closes cleanly without a reply said nothing: "silent",
    // as a stuck server is. One that resets the connection is not an adb
    // server: "other", with the system's words for the reset.
    const cases: readonly [string, Partial<AdbServerAnswer>][] = [
      [
        "HTTP/1.1 400 Bad Request\r\n\r\n",
        { kind: "other", detail: "a reply that is not adb's" },
      ],
      ["FAIL0005nope!", { kind: "other", detail: "a failure: nope!" }],
      ["end", { kind: "silent" }],
      ["reset", { kind: "other" }],
    ];
    for (const [reply, expected] of cases) {
      const server = createServer((socket) => {
        socket.on("error", () => undefined);
        socket.on("data", () => {
          if (reply === "end") {
            socket.end();
          } else if (reply === "reset") {
            socket.resetAndDestroy();
          } else {
            socket.write(reply);
          }
        });
      });
      await new Promise<void>((resolve) => {
        server.listen(0, "127.0.0.1", resolve);
      });
      const address = server.address();
      const port =
        address !== null && typeof address === "object" ? address.port : 0;
      try {
        expect(
          await askAdbServer({ host: "127.0.0.1", port }, 2000),
        ).toMatchObject(expected);
      } finally {
        await closed(server);
      }
    }
  });
});

describe("running adb", () => {
  it("gives up on a command that does not answer within its limit, and says so", () => {
    // Node stands in for an adb that never answers.
    const run = realAdb(process.execPath, () => 500);
    const started = Date.now();
    const result = run(["-e", "setTimeout(() => {}, 20000)"]);
    expect(Date.now() - started).toBeLessThan(10_000);
    expect(result.status).toBeNull();
    expect(result.stderr).toMatch(/adb gave no answer within 0\.5 s/u);
  });

  it("says plainly when adb cannot be run at all", () => {
    const result = realAdb(join(folder, "no-adb-here.exe"))(["devices"]);
    expect(result.status).toBeNull();
    expect(result.stderr).toMatch(/^adb could not be run: /u);
    expect(result.stderr).not.toMatch(/null/u);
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

  it("refuses a serial no running device has", () => {
    const { adb, calls } = fakeAdb({ devices: ok(DEVICES) });
    expect(() => checkEmulator("emulator-5560", null, adb)).toThrow(
      /No running device has the serial emulator-5560\. Running emulators: emulator-5554 \(device\), emulator-5556 \(offline\)\. This tool starts no emulator/u,
    );
    expect(calls).toEqual(["devices"]);
  });

  it("refuses a device that is not an emulator", () => {
    const { adb } = fakeAdb({ devices: ok(DEVICES) });
    expect(() => checkEmulator("R58N12ABCDE", null, adb)).toThrow(
      /R58N12ABCDE is not an emulator: it may be a person's phone/u,
    );
  });

  it("refuses an emulator that is not ready", () => {
    const { adb } = fakeAdb({ devices: ok(DEVICES) });
    expect(() => checkEmulator("emulator-5556", null, adb)).toThrow(
      /emulator-5556 is offline, not ready/u,
    );
  });

  it("refuses an emulator whose system has not finished booting, though adb lists it", () => {
    const { adb } = fakeAdb({
      devices: ok(DEVICES),
      "-s emulator-5554 shell getprop sys.boot_completed": ok("\n"),
    });
    expect(() => checkEmulator("emulator-5554", null, adb)).toThrow(
      /emulator-5554 has not finished booting \(sys\.boot_completed is not 1\)/u,
    );
  });

  it("does not refuse a ready emulator because others run", () => {
    const three = [
      "List of devices attached",
      "emulator-5554\tdevice",
      "emulator-5556\tdevice",
      "emulator-5558\tdevice",
    ].join("\n");
    const { adb } = fakeAdb({
      devices: ok(three),
      "-s emulator-5554 shell getprop": BOOTED,
      "-s emulator-5554 shell pm list packages": LISTED,
    });
    expect(checkEmulator("emulator-5554", null, adb)).toEqual({
      serial: "emulator-5554",
      hasExpoGo: true,
    });
  });

  it("refuses when adb itself fails", () => {
    const { adb } = fakeAdb({
      devices: { status: 1, stdout: "", stderr: "cannot connect to daemon" },
    });
    expect(() => checkEmulator("emulator-5554", null, adb)).toThrow(
      /adb devices failed.*cannot connect to daemon/u,
    );
  });

  it("refuses, before anything starts, an emulator without Expo Go when no APK is given", () => {
    const { adb } = fakeAdb({
      devices: ok(DEVICES),
      "-s emulator-5554 shell getprop": BOOTED,
      "-s emulator-5554 shell pm list packages": ok(""),
    });
    expect(() => checkEmulator("emulator-5554", null, adb)).toThrow(
      /Expo Go is not installed on emulator-5554\..*--expo-go-apk <file>.*Nothing was started\./u,
    );
  });

  it("does not take a package whose name only starts with Expo Go's", () => {
    const { adb } = fakeAdb({
      devices: ok(DEVICES),
      "-s emulator-5554 shell getprop": BOOTED,
      "-s emulator-5554 shell pm list packages": ok(
        "package:host.exp.exponent.other\n",
      ),
    });
    expect(() => checkEmulator("emulator-5554", null, adb)).toThrow(
      /Expo Go is not installed/u,
    );
  });

  it("refuses an APK that is not there, before anything starts", () => {
    const { adb } = fakeAdb({
      devices: ok(DEVICES),
      "-s emulator-5554 shell getprop": BOOTED,
      "-s emulator-5554 shell pm list packages": ok(""),
    });
    expect(() =>
      checkEmulator("emulator-5554", join(folder, "missing.apk"), adb),
    ).toThrow(/There is no file at .*missing\.apk\. Nothing was started\./u);
  });

  it("takes a ready emulator with Expo Go, after asking the server, every call by serial", async () => {
    const { adb, calls } = fakeAdb({
      version: VERSION,
      devices: ok(DEVICES),
      "-s emulator-5554 shell getprop": BOOTED,
      "-s emulator-5554 shell pm list packages": LISTED,
    });
    const target = await prepareEmulator({
      serial: "emulator-5554",
      expoGoApk: null,
      env: { ANDROID_HOME: "C:\\Sdk" },
      exists: () => true,
      adbAt: () => adb,
      askServer: () => Promise.resolve({ kind: "version", version: 41 }),
    });
    expect(target).toMatchObject({ serial: "emulator-5554", hasExpoGo: true });
    expect(calls).toEqual([
      "version",
      "devices",
      "-s emulator-5554 shell getprop sys.boot_completed",
      "-s emulator-5554 shell pm list packages host.exp.exponent",
    ]);
  });
});

describe("opening the app", () => {
  const OPEN =
    "-s emulator-5554 shell am start -a android.intent.action.VIEW -d 'exp://127.0.0.1:8101?__expo_disable_fab=1&__expo_disable_auto_launch=1&__expo_disable_onboarding=1'";

  it("reverses the slot's two ports on that emulator alone, closes an open copy, and opens the app through its loopback", () => {
    const { adb, calls } = fakeAdb({
      "-s emulator-5554 shell dumpsys": ok("    versionName=58.0.5\n"),
    });
    const lines: string[] = [];
    const url = openOnEmulator({
      target: { serial: "emulator-5554", hasExpoGo: true },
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
      "-s emulator-5554 shell dumpsys package host.exp.exponent",
      "-s emulator-5554 reverse tcp:8101 tcp:8101",
      "-s emulator-5554 reverse tcp:3101 tcp:3101",
      // An open copy would be brought forward with the code it last loaded.
      "-s emulator-5554 shell am force-stop host.exp.exponent",
      // -W waits until Expo Go is up: a VIEW sent while it starts cold is lost.
      "-s emulator-5554 shell am start -W -n host.exp.exponent/.experience.HomeActivity",
      OPEN,
    ]);
    expect(lines.join("\n")).toMatch(/Expo Go 58\.0\.5 is installed/u);
    expect(
      calls.some((c) =>
        /uninstall|--remove-all|kill-server|start-server|emu kill|pm clear/u.test(
          c,
        ),
      ),
    ).toBe(false);
  });

  it("installs Expo Go with a plain install, which replaces nothing, and checks it is there after", () => {
    const apk = join(folder, "expo-go.apk");
    writeFileSync(apk, "not really an apk");
    let installed = false;
    const calls: string[] = [];
    const adb: AdbRunner = (args) => {
      const joined = args.join(" ");
      calls.push(joined);
      if (joined.startsWith("-s emulator-5554 install")) {
        installed = true;
        return ok("Performing Streamed Install\nSuccess\n");
      }
      if (joined.startsWith("-s emulator-5554 shell pm list packages")) {
        return installed ? LISTED : ok("");
      }
      return ok();
    };
    openOnEmulator({
      target: { serial: "emulator-5554", hasExpoGo: false },
      appPort: 8101,
      serverPort: 3101,
      expoGoApk: apk,
      adb,
      log: () => undefined,
    });
    expect(calls[0]).toBe(`-s emulator-5554 install ${apk}`);
    expect(calls[1]).toBe(
      "-s emulator-5554 shell pm list packages host.exp.exponent",
    );
    expect(calls.at(-1)).toBe(OPEN);
  });

  it("fails when an install that exits zero reports a failure, or leaves no Expo Go", () => {
    const apk = join(folder, "expo-go.apk");
    writeFileSync(apk, "not really an apk");
    const reporting = fakeAdb({
      "-s emulator-5554 install": ok(
        "Performing Streamed Install\nFailure [INSTALL_FAILED_INSUFFICIENT_STORAGE]\n",
      ),
    });
    expect(() =>
      openOnEmulator({
        target: { serial: "emulator-5554", hasExpoGo: false },
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: apk,
        adb: reporting.adb,
        log: () => undefined,
      }),
    ).toThrow(/Installing Expo Go on emulator-5554 failed: [\s\S]*Failure \[/u);
    const silent = fakeAdb({
      "-s emulator-5554 install": ok("Success\n"),
      "-s emulator-5554 shell pm list packages": ok(""),
    });
    expect(() =>
      openOnEmulator({
        target: { serial: "emulator-5554", hasExpoGo: false },
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: apk,
        adb: silent.adb,
        log: () => undefined,
      }),
    ).toThrow(/Expo Go is still not installed on emulator-5554 after/u);
  });

  it("stops before opening when a reverse fails", () => {
    const { adb, calls } = fakeAdb({
      "-s emulator-5554 reverse tcp:3101": {
        status: 1,
        stdout: "",
        stderr: "adb: error: cannot bind listener",
      },
    });
    expect(() =>
      openOnEmulator({
        target: { serial: "emulator-5554", hasExpoGo: true },
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: null,
        adb,
        log: () => undefined,
      }),
    ).toThrow(/Reversing port 3101 on emulator-5554 failed: adb: error/u);
    expect(calls.some((c) => c.includes("am start"))).toBe(false);
  });

  it("fails when the activity manager reports an error with a zero exit", () => {
    const { adb } = fakeAdb({
      "-s emulator-5554 shell am start -W -n": ok(
        "Error: Activity class {host.exp.exponent/.experience.HomeActivity} does not exist.\n",
      ),
    });
    expect(() =>
      openOnEmulator({
        target: { serial: "emulator-5554", hasExpoGo: true },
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
