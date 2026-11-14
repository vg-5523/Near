/**
 * Tests of reading what `npm run dev:start` was asked.
 */

import { describe, expect, it } from "vitest";
import { parseStartArgs } from "./startArgs.ts";

describe("dev:start's arguments", () => {
  it("serves this machine only unless asked, and keeps service names", () => {
    expect(parseStartArgs(["server"], {})).toEqual({
      names: ["server"],
      phone: false,
      address: null,
      emulator: null,
      expoGoApk: null,
      withExpoAccount: false,
    });
  });

  it("reads phone mode, an address, which implies it, and an emulator", () => {
    expect(parseStartArgs(["--phone"], {}).phone).toBe(true);
    expect(parseStartArgs(["--address", "192.168.1.87"], {})).toMatchObject({
      phone: true,
      address: "192.168.1.87",
    });
    expect(
      parseStartArgs(
        ["--emulator", "emulator-5554", "--expo-go-apk", "go.apk", "app"],
        {},
      ),
    ).toEqual({
      names: ["app"],
      phone: false,
      address: null,
      emulator: "emulator-5554",
      expoGoApk: "go.apk",
      withExpoAccount: false,
    });
  });

  it("refuses an option npm took as its own setting", () => {
    expect(() => parseStartArgs([], { npm_config_phone: "true" })).toThrow(
      /npm read --phone as its own setting.*Nothing was started/u,
    );
    expect(() =>
      parseStartArgs(["emulator-5554"], { npm_config_emulator: "true" }),
    ).toThrow(/npm read --emulator/u);
  });

  it("refuses an unknown option, a missing value and a repeated one", () => {
    expect(() => parseStartArgs(["--tunnel"], {})).toThrow(
      /There is no option --tunnel/u,
    );
    expect(() => parseStartArgs(["--emulator"], {})).toThrow(
      /--emulator needs a value/u,
    );
    expect(() => parseStartArgs(["--address", "--phone"], {})).toThrow(
      /--address needs a value/u,
    );
    expect(() =>
      parseStartArgs(["--address", "1.2.3.4", "--address", "5.6.7.8"], {}),
    ).toThrow(/--address is given twice/u);
    expect(() => parseStartArgs(["--expo-go-apk", "go.apk"], {})).toThrow(
      /--expo-go-apk needs --emulator/u,
    );
  });

  it("goes online with the machine's Expo account only when asked by name, and only in phone mode", () => {
    expect(
      parseStartArgs(["--phone", "--online-with-expo-account"], {}),
    ).toMatchObject({ phone: true, withExpoAccount: true });
    expect(parseStartArgs(["--phone"], {}).withExpoAccount).toBe(false);
    expect(() => parseStartArgs(["--online-with-expo-account"], {})).toThrow(
      /--online-with-expo-account needs --phone/u,
    );
    expect(() =>
      parseStartArgs(["--phone"], {
        npm_config_online_with_expo_account: "true",
      }),
    ).toThrow(/npm read --online-with-expo-account as its own setting/u);
  });
});
