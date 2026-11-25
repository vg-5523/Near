/**
 * Tests of the choice of position with rough readings
 * (`docs/specs/008-rough-positions.md`): a real or made-up reading rougher
 * than the limit gives no position, and the saved made-up position keeps its
 * made-up figure.
 */

import { describe, expect, it } from "vitest";
import type { Position } from "@proximity/shared";
import {
  choosePosition,
  choosePositionWithoutAsking,
  parseAccuracyInput,
  parseSavedPosition,
  savedPositionText,
  type DeviceReading,
  type DeviceSource,
  type SavedPosition,
} from "./positionSource";
import type { PermissionPrecision, RoughVerdict } from "./roughReading";
import { say } from "../wording";

/** The spec's `MAX_POSITION_ERROR`. */
const LIMIT_M = 500;

const HERE: Position = { lat: 48.8566, lng: 2.3522 };

/** A device that allows the app at `precision` and answers each fix with the next of `figures`, recording what it set aside. */
function device(
  figures: readonly (number | null)[],
  precision: PermissionPrecision = "precise",
): DeviceSource & { readonly setAsides: RoughVerdict[] } {
  const setAsides: RoughVerdict[] = [];
  let next = 0;
  const fix = (): Promise<DeviceReading | null> => {
    const accuracyM = figures[next] ?? null;
    next += 1;
    return Promise.resolve({ position: HERE, accuracyM });
  };
  const answer = Promise.resolve({ isGranted: true, precision });
  return {
    hasPermission: () => answer,
    requestPermission: () => answer,
    wouldAsk: () => Promise.resolve(false),
    readFix: fix,
    readFixWithoutDialog: fix,
    // DIAG(android-position)
    setAside(verdict) {
      setAsides.push(verdict);
    },
    setAsides,
  };
}

const NEVER_ASKED: DeviceSource = {
  hasPermission: () => Promise.reject(new Error("the device was asked")),
  requestPermission: () => Promise.reject(new Error("the device was asked")),
  wouldAsk: () => Promise.reject(new Error("the device was asked")),
  readFix: () => Promise.reject(new Error("the device was asked")),
  readFixWithoutDialog: () => Promise.reject(new Error("the device was asked")),
};

const PLACED = {
  kind: "position",
  position: HERE,
  source: "device",
  isMadeUp: false,
} as const;

function fromDevice(source: DeviceSource, saved: SavedPosition | null = null) {
  return { address: null, saved, device: source, maxPositionErrorM: LIMIT_M };
}

describe("choosing a position with rough readings", () => {
  it("spec 008 case 1: a reading good to 30 m is reported", async () => {
    await expect(choosePosition(fromDevice(device([30])))).resolves.toEqual(
      PLACED,
    );
  });

  it("spec 008 case 2: a reading good to 800 m gives no position, and is set aside as too rough", async () => {
    const source = device([800]);
    for (const choose of [choosePosition, choosePositionWithoutAsking]) {
      await expect(choose(fromDevice(device([800])))).resolves.toEqual({
        kind: "tooRough",
      });
    }
    await choosePosition(fromDevice(source));
    // DIAG(android-position)
    expect(source.setAsides).toEqual(["tooRough"]);
  });

  it("spec 008 case 5: a reading good to exactly 500 m is reported, one good to 501 m is not", async () => {
    await expect(choosePosition(fromDevice(device([500])))).resolves.toEqual(
      PLACED,
    );
    await expect(choosePosition(fromDevice(device([501])))).resolves.toEqual({
      kind: "tooRough",
    });
  });

  it("spec 008 case 9: a reading good to 2,000 m is too rough, not unavailable", async () => {
    await expect(choosePosition(fromDevice(device([2_000])))).resolves.toEqual({
      kind: "tooRough",
    });
  });

  it("spec 008 case 10: after readings good to 1,200 m, one good to 40 m is reported", async () => {
    const source = device([1_200, 1_200, 40]);
    await expect(
      choosePositionWithoutAsking(fromDevice(source)),
    ).resolves.toEqual({ kind: "tooRough" });
    await expect(
      choosePositionWithoutAsking(fromDevice(source)),
    ).resolves.toEqual({ kind: "tooRough" });
    await expect(
      choosePositionWithoutAsking(fromDevice(source)),
    ).resolves.toEqual(PLACED);
  });

  it("spec 008 case 11: with approximate permission, a reading good to 2,000 m needs precise location", async () => {
    const source = device([2_000], "approximate");
    await expect(choosePosition(fromDevice(source))).resolves.toEqual({
      kind: "needsPrecise",
    });
    // DIAG(android-position)
    expect(source.setAsides).toEqual(["needsPrecise"]);
  });

  it("spec 008 case 11: with approximate permission, a reading within the limit is still reported", async () => {
    await expect(
      choosePosition(fromDevice(device([200], "approximate"))),
    ).resolves.toEqual(PLACED);
  });

  it("spec 008 case 12: a reading with no figure is reported, and a made-up position with no figure is used", async () => {
    await expect(choosePosition(fromDevice(device([null])))).resolves.toEqual(
      PLACED,
    );
    await expect(
      choosePosition(
        fromDevice(NEVER_ASKED, { position: HERE, accuracyM: null }),
      ),
    ).resolves.toEqual({
      kind: "position",
      position: HERE,
      source: "saved",
      isMadeUp: true,
    });
    await expect(
      choosePosition({
        address: HERE,
        saved: null,
        device: NEVER_ASKED,
        maxPositionErrorM: LIMIT_M,
      }),
    ).resolves.toMatchObject({ kind: "position", source: "address" });
  });

  it("spec 008 case 13: a made-up figure of 800 m gives no position without asking the device, and 30 m is reported", async () => {
    for (const choose of [choosePosition, choosePositionWithoutAsking]) {
      await expect(
        choose(fromDevice(NEVER_ASKED, { position: HERE, accuracyM: 800 })),
      ).resolves.toEqual({ kind: "tooRough" });
      await expect(
        choose(fromDevice(NEVER_ASKED, { position: HERE, accuracyM: 30 })),
      ).resolves.toEqual({
        kind: "position",
        position: HERE,
        source: "saved",
        isMadeUp: true,
      });
    }
  });

  it("spec 008 rule 6: a made-up figure at exactly the limit is used, and one just over it is not", async () => {
    await expect(
      choosePosition(
        fromDevice(NEVER_ASKED, { position: HERE, accuracyM: 500 }),
      ),
    ).resolves.toMatchObject({ kind: "position" });
    await expect(
      choosePosition(
        fromDevice(NEVER_ASKED, { position: HERE, accuracyM: 501 }),
      ),
    ).resolves.toEqual({ kind: "tooRough" });
  });

  it("spec 008, must not happen: the phone's figure is not in what is reported", async () => {
    const choice = await choosePosition(fromDevice(device([30])));
    expect(JSON.stringify(choice)).not.toContain("accuracy");
  });
});

describe("the saved made-up position", () => {
  it("keeps its made-up figure through storage", () => {
    const saved: SavedPosition = { position: HERE, accuracyM: 800 };
    expect(parseSavedPosition(savedPositionText(saved))).toEqual(saved);
    const none: SavedPosition = { position: HERE, accuracyM: null };
    expect(savedPositionText(none)).toBe(JSON.stringify(HERE));
    expect(parseSavedPosition(savedPositionText(none))).toEqual(none);
  });

  it("reads a position stored without a figure as having none", () => {
    expect(parseSavedPosition(JSON.stringify(HERE))).toEqual({
      position: HERE,
      accuracyM: null,
    });
  });

  it("reads a stored figure that is not a number of metres, 0 or more, as none", () => {
    for (const accuracyM of [-1, "800", null, true]) {
      expect(
        parseSavedPosition(JSON.stringify({ ...HERE, accuracyM })),
      ).toEqual({ position: HERE, accuracyM: null });
    }
  });

  it("reads nothing from nothing, from text that is not a position, and from text that is not JSON", () => {
    expect(parseSavedPosition(null)).toBeNull();
    expect(parseSavedPosition(JSON.stringify({ lat: 200, lng: 0 }))).toBeNull();
    expect(parseSavedPosition("{")).toBeNull();
  });

  it("takes a typed figure: empty for none, a number of metres, 0 or more, else invalid", () => {
    expect(parseAccuracyInput("")).toBeNull();
    expect(parseAccuracyInput("  ")).toBeNull();
    expect(parseAccuracyInput("800")).toBe(800);
    expect(parseAccuracyInput("0")).toBe(0);
    expect(parseAccuracyInput("30.5")).toBe(30.5);
    expect(parseAccuracyInput("-1")).toBe("invalid");
    expect(parseAccuracyInput("far")).toBe("invalid");
    expect(parseAccuracyInput("Infinity")).toBe("invalid");
  });
});

describe("the override bar's sentence", () => {
  it("spec 008 rule 6: names the made-up figure, and says nothing of one when there is none", () => {
    expect(
      say("override.on", { position: HERE, source: "saved", accuracyM: 800 }),
    ).toBe(
      "Made-up position in use (saved on this device): 48.856600, 2.352200, made-up accuracy 800 m",
    );
    expect(
      say("override.on", {
        position: HERE,
        source: "address",
        accuracyM: null,
      }),
    ).toBe(
      "Made-up position in use (from the page address): 48.856600, 2.352200",
    );
  });
});
