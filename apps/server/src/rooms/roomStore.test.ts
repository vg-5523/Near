/**
 * Tests of what the rooms feature's store keeps: nicknames and positions as
 * they stood at the last calculation, and only the reports of users still
 * eligible.
 */

import { describe, expect, it } from "vitest";
import { initialRoomState, type RoomStepState } from "@proximity/shared";
import { RoomStore } from "./roomStore.ts";

const HERE = { lat: 48.8566, lng: 2.3522 };

/** A calculation's state in which exactly `eligible` are eligible. */
function stateWith(eligible: readonly string[]): RoomStepState {
  return { ...initialRoomState(), eligibleIds: new Set(eligible) };
}

describe("RoomStore", () => {
  it("gives the nickname of the last calculation, not of a report since", () => {
    const store = new RoomStore(1);
    store.setReport("u-alpha", HERE, "Kind Owl", 10);
    expect(store.nicknameOf("u-alpha")).toBeNull();
    store.setStepState(stateWith(["u-alpha"]));
    store.setReport("u-alpha", HERE, "Bold Lynx", 20);
    expect(store.nicknameOf("u-alpha")).toBe("Kind Owl");
    store.setStepState(stateWith(["u-alpha"]));
    expect(store.nicknameOf("u-alpha")).toBe("Bold Lynx");
  });

  it("gives the position of the last calculation, not of a report since", () => {
    const store = new RoomStore(1);
    const there = { lat: 48.8575, lng: 2.3522 };
    store.setReport("u-alpha", HERE, "Kind Owl", 10);
    expect(store.calculatedPositionOf("u-alpha")).toBeNull();
    store.setStepState(stateWith(["u-alpha"]));
    store.setReport("u-alpha", there, "Kind Owl", 20);
    expect(store.calculatedPositionOf("u-alpha")).toEqual(HERE);
    store.setStepState(stateWith(["u-alpha"]));
    expect(store.calculatedPositionOf("u-alpha")).toEqual(there);
    store.setStepState(stateWith([]));
    expect(store.calculatedPositionOf("u-alpha")).toBeNull();
  });

  it("forgets the report and nickname of a user no longer eligible, and keeps their member key", () => {
    const store = new RoomStore(1);
    store.setReport("u-alpha", HERE, "Kind Owl", 10);
    store.setReport("u-beta", HERE, "Bold Lynx", 10);
    store.setStepState(stateWith(["u-alpha"]));
    expect(store.newestReports().map((report) => report.userId)).toEqual([
      "u-alpha",
    ]);
    expect(store.nicknameOf("u-beta")).toBeNull();
    expect(store.memberKeyOf("u-beta")).toEqual({ key: "m2", number: 2 });
    store.setReport("u-beta", HERE, "Bold Lynx", 30);
    expect(store.memberKeyOf("u-beta")).toEqual({ key: "m2", number: 2 });
  });
});
