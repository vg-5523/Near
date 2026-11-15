/**
 * Tests of the strip over the conversation: the connection first, in its
 * tone, then the last report while connected, and nothing when all is well.
 */

import { describe, expect, it } from "vitest";
import { say } from "../wording";
import type { ReportStatus } from "./positionKeeper";
import type { ConnectionState } from "./socketClient";
import { standingOf } from "./standing";

const REPORTED: ReportStatus = { kind: "reported" };
const NOT_DELIVERED: ReportStatus = { kind: "notDelivered" };

describe("standingOf", () => {
  it.each<[ConnectionState | null, string, string, string]>([
    [null, "danger", "refused", "connection.notConfigured"],
    ["replaced", "danger", "refused", "connection.replaced"],
    ["stopped", "danger", "refused", "connection.stopped"],
    ["offline", "warning", "notDelivered", "connection.offline"],
    ["reconnecting", "quiet", "pending", "connection.reconnecting"],
  ])(
    "speaks for a connection of %s, whatever the report says",
    (connectionState, tone, square, sentence) => {
      for (const reportStatus of [REPORTED, NOT_DELIVERED]) {
        expect(standingOf({ connectionState, reportStatus })).toEqual({
          tone,
          square,
          sentence,
          action: null,
        });
      }
    },
  );

  it("speaks quietly for the report while connected", () => {
    expect(
      standingOf({ connectionState: "connected", reportStatus: NOT_DELIVERED }),
    ).toEqual({
      tone: "quiet",
      square: "pending",
      sentence: "report.notDelivered",
      action: null,
    });
    expect(
      standingOf({
        connectionState: "connected",
        reportStatus: { kind: "tooRough" },
      })?.sentence,
    ).toBe("report.tooRough");
  });

  it("stands no strip while connected and the report went well", () => {
    expect(
      standingOf({ connectionState: "connected", reportStatus: REPORTED }),
    ).toBeNull();
  });

  it("names only sentences the wording has", () => {
    const states: readonly (ConnectionState | null)[] = [
      null,
      "connected",
      "reconnecting",
      "offline",
      "replaced",
      "stopped",
    ];
    for (const connectionState of states) {
      const strip = standingOf({
        connectionState,
        reportStatus: NOT_DELIVERED,
      });
      expect(strip === null ? "" : say(strip.sentence)).not.toBe("");
    }
  });
});
