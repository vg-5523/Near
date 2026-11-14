/**
 * Tests of the app's plain logic: the server address, the address parameters,
 * making a user id and choosing the position to report.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import type { Position } from "@proximity/shared";
import { userIdSchema } from "@proximity/shared/protocol";
import { parseAddressParams, parsePositionInput } from "./addressParams";
import {
  DEVICE_WAIT_MS,
  choosePosition,
  madeUpPosition,
  type DeviceSource,
} from "./positionSource";
import { hostFrom, resolveServerAddress } from "./serverAddress";
import { USER_ID_LENGTH, makeUserId, storedOrNewUserId } from "./userId";

const WEB = { property: "window.location.hostname", raw: "192.168.1.5" };

describe("resolveServerAddress", () => {
  it("uses EXPO_PUBLIC_SERVER_URL when it is set, before anything else", () => {
    expect(
      resolveServerAddress({
        serverUrl: "https://chat.example.org/",
        serverPort: "3101",
        bundleHost: WEB,
      }),
    ).toEqual({
      isConfigured: true,
      url: "https://chat.example.org",
      source: "EXPO_PUBLIC_SERVER_URL",
      bundleHost: WEB,
    });
  });

  it("uses the bundle's host with the server port", () => {
    expect(
      resolveServerAddress({
        serverUrl: null,
        serverPort: "3101",
        bundleHost: WEB,
      }),
    ).toMatchObject({ isConfigured: true, url: "http://192.168.1.5:3101" });
  });

  it("replaces localhost with 127.0.0.1", () => {
    expect(
      resolveServerAddress({
        serverUrl: null,
        serverPort: "3101",
        bundleHost: { property: "window.location.hostname", raw: "localhost" },
      }),
    ).toMatchObject({ url: "http://127.0.0.1:3101" });
  });

  it.each([
    ["no port", { serverPort: null }, "NO_PORT"],
    ["a port that is not a number", { serverPort: "31o1" }, "BAD_PORT"],
    ["port 0", { serverPort: "0" }, "BAD_PORT"],
    ["a port above 65535", { serverPort: "70000" }, "BAD_PORT"],
    ["no bundle host", { bundleHost: null }, "NO_HOST"],
    [
      "an empty bundle host",
      { bundleHost: { property: "expoConfig.hostUri", raw: null } },
      "NO_HOST",
    ],
    ["a URL that is not http", { serverUrl: "ftp://x" }, "BAD_URL"],
  ])("is not configured with %s", (_label, change, reason) => {
    expect(
      resolveServerAddress({
        serverUrl: null,
        serverPort: "3101",
        bundleHost: WEB,
        ...change,
      }),
    ).toMatchObject({ isConfigured: false, reason });
  });
});

describe("hostFrom", () => {
  it.each([
    ["192.168.1.5:8101", "192.168.1.5"],
    ["http://192.168.1.5:8101/--/path", "192.168.1.5"],
    ["exp://10.0.2.2:8101", "10.0.2.2"],
    ["localhost", "127.0.0.1"],
    ["LOCALHOST:8101", "127.0.0.1"],
    ["[::1]:8101", "[::1]"],
    ["desk.local", "desk.local"],
  ])("reads %s as %s", (raw, host) => {
    expect(hostFrom(raw)).toBe(host);
  });

  it.each(["", "  ", "a b:1", "http://", null])(
    "reads no host from %j",
    (raw) => {
      expect(hostFrom(raw)).toBeNull();
    },
  );
});

describe("parseAddressParams", () => {
  it("reads a user and a position", () => {
    expect(parseAddressParams("?user=a&lat=51.5&lng=-0.12")).toEqual({
      userId: "a",
      position: { lat: 51.5, lng: -0.12 },
      ignored: [],
    });
  });

  it("reads a user alone", () => {
    expect(parseAddressParams("?user=b_2")).toEqual({
      userId: "b_2",
      position: null,
      ignored: [],
    });
  });

  it("reads nothing from an empty address", () => {
    expect(parseAddressParams("")).toEqual({
      userId: null,
      position: null,
      ignored: [],
    });
  });

  it("ignores a bad user id and keeps the position", () => {
    expect(parseAddressParams("?user=bad%20id&lat=1&lng=2")).toEqual({
      userId: null,
      position: { lat: 1, lng: 2 },
      ignored: [{ name: "user", value: "bad id", reason: "INVALID" }],
    });
  });

  it("ignores a lat without a lng, and a lng without a lat", () => {
    expect(parseAddressParams("?lat=1").ignored).toEqual([
      { name: "lat", value: "1", reason: "WITHOUT_PARTNER" },
    ]);
    expect(parseAddressParams("?lng=1").ignored).toEqual([
      { name: "lng", value: "1", reason: "WITHOUT_PARTNER" },
    ]);
    expect(parseAddressParams("?lat=1").position).toBeNull();
  });

  it.each([
    ["NaN", "?lat=NaN&lng=1"],
    ["an empty value", "?lat=&lng=1"],
    ["a latitude out of range", "?lat=90.5&lng=1"],
    ["a longitude out of range", "?lat=1&lng=-180.5"],
    ["infinity", "?lat=Infinity&lng=1"],
    ["a word", "?lat=north&lng=1"],
  ])("ignores %s and lists both coordinates", (_label, search) => {
    const params = parseAddressParams(search);
    expect(params.position).toBeNull();
    expect(params.ignored.map((item) => item.name)).toEqual(["lat", "lng"]);
  });
});

describe("makeUserId", () => {
  it("makes an id the protocol accepts, of the full length", () => {
    const id = makeUserId((bytes) => {
      bytes.forEach((_, i) => {
        bytes[i] = (i * 37) % 256;
      });
    });
    expect(id).toHaveLength(USER_ID_LENGTH);
    expect(userIdSchema.safeParse(id).success).toBe(true);
  });

  it("uses every byte: two sources that differ in one byte give two ids", () => {
    const zeros = makeUserId((bytes) => bytes.fill(0));
    const oneByte = makeUserId((bytes) => {
      bytes.fill(0);
      bytes[USER_ID_LENGTH - 1] = 1;
    });
    expect(zeros).toBe("A".repeat(USER_ID_LENGTH));
    expect(oneByte).not.toBe(zeros);
  });

  it("maps byte 63 and byte 255 to the last character", () => {
    expect(makeUserId((bytes) => bytes.fill(63))).toBe(
      "-".repeat(USER_ID_LENGTH),
    );
    expect(makeUserId((bytes) => bytes.fill(255))).toBe(
      "-".repeat(USER_ID_LENGTH),
    );
  });
});

describe("storedOrNewUserId", () => {
  const fill = (bytes: Uint8Array): void => {
    bytes.fill(1);
  };

  it("keeps a valid stored id", () => {
    expect(storedOrNewUserId("kept-id", fill)).toEqual({
      userId: "kept-id",
      isNew: false,
    });
  });

  it.each([null, "", "bad id", "x".repeat(65)])(
    "makes a new id in place of %j",
    (stored) => {
      expect(storedOrNewUserId(stored, fill)).toEqual({
        userId: "B".repeat(USER_ID_LENGTH),
        isNew: true,
      });
    },
  );
});

describe("choosePosition", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const here = { lat: 10, lng: 20 };
  const saved = { lat: 30, lng: 40 };
  const real = { lat: 50, lng: 60 };
  const neverAsked: DeviceSource = {
    requestPermission: () => {
      throw new Error(
        "The device was asked although a made-up position was set.",
      );
    },
    readFix: () => {
      throw new Error(
        "The device was asked although a made-up position was set.",
      );
    },
  };
  function device(
    isGranted: boolean,
    fix: () => Promise<Position | null>,
  ): DeviceSource {
    return {
      requestPermission: () => Promise.resolve(isGranted),
      readFix: fix,
    };
  }

  it("prefers the address's position, then the saved one, without asking the device", async () => {
    await expect(
      choosePosition({ address: here, saved, device: neverAsked }),
    ).resolves.toEqual({
      kind: "position",
      position: here,
      source: "address",
      isMadeUp: true,
    });
    await expect(
      choosePosition({ address: null, saved, device: neverAsked }),
    ).resolves.toEqual({
      kind: "position",
      position: saved,
      source: "saved",
      isMadeUp: true,
    });
  });

  it("uses the device's position when nothing is made up", async () => {
    await expect(
      choosePosition({
        address: null,
        saved: null,
        device: device(true, () => Promise.resolve(real)),
      }),
    ).resolves.toEqual({
      kind: "position",
      position: real,
      source: "device",
      isMadeUp: false,
    });
  });

  it("gives refused when the permission is refused, without reading a fix", async () => {
    await expect(
      choosePosition({
        address: null,
        saved: null,
        device: device(false, () => {
          throw new Error("A fix was read without permission.");
        }),
      }),
    ).resolves.toEqual({ kind: "refused" });
  });

  it("gives unavailable when the fix fails, is invalid, or the permission request fails", async () => {
    for (const source of [
      device(true, () => Promise.reject(new Error("no fix"))),
      device(true, () => Promise.resolve(null)),
      {
        requestPermission: () => Promise.reject(new Error("no module")),
        readFix: () => Promise.resolve(real),
      },
    ]) {
      await expect(
        choosePosition({ address: null, saved: null, device: source }),
      ).resolves.toEqual({ kind: "unavailable" });
    }
  });

  it("gives unavailable when no fix has come within the wait, and not before", async () => {
    vi.useFakeTimers();
    let settled = false;
    const choice = choosePosition({
      address: null,
      saved: null,
      device: device(true, () => new Promise<Position | null>(() => undefined)),
    }).then((value) => {
      settled = true;
      return value;
    });
    await vi.advanceTimersByTimeAsync(DEVICE_WAIT_MS - 1);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await expect(choice).resolves.toEqual({ kind: "unavailable" });
  });

  it("names the made-up position in use for the override bar", () => {
    expect(madeUpPosition(null, null)).toBeNull();
    expect(madeUpPosition(here, saved)).toEqual({
      position: here,
      source: "address",
    });
    expect(madeUpPosition(null, saved)).toEqual({
      position: saved,
      source: "saved",
    });
  });
});

describe("parsePositionInput", () => {
  it("reads two typed coordinates", () => {
    expect(parsePositionInput(" 51.5", "-0.12 ")).toEqual({
      lat: 51.5,
      lng: -0.12,
    });
  });

  it.each([
    ["", "1"],
    ["1", ""],
    ["NaN", "1"],
    ["91", "1"],
    ["1", "181"],
    ["1,5", "2"],
  ])("refuses %j, %j", (lat, lng) => {
    expect(parsePositionInput(lat, lng)).toBeNull();
  });
});
