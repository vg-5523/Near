/**
 * Tests of the strip over the conversation: the connection first, in its
 * tone, then the last report while connected, and nothing when all is well;
 * and while the connection is down, the report's sentence under the
 * connection's, but never "not delivered" or "finding your position".
 */

import { describe, expect, it } from "vitest";
import { say } from "../wording";
import type { ReportStatus } from "./positionKeeper";
import type { ConnectionState } from "./socketClient";
import { standingOf } from "./standing";

const REPORTED: ReportStatus = { kind: "reported" };
const NOT_DELIVERED: ReportStatus = { kind: "notDelivered" };
const STARTING: ReportStatus = { kind: "starting" };

/** Every state of the connection but connected, and the app with no server. */
const DOWN: readonly (ConnectionState | null)[] = [
  null,
  "reconnecting",
  "offline",
  "replaced",
  "stopped",
];

/** Each report that is a fault of its own, with its sentence. */
const FAULTS: readonly [ReportStatus, string][] = [
  [{ kind: "permissionRefused" }, "report.permissionRefused"],
  [{ kind: "unavailable" }, "report.unavailable"],
  [{ kind: "tooRough" }, "report.tooRough"],
  [{ kind: "needsPrecise" }, "report.needsPrecise"],
  [{ kind: "refused", code: "INVALID_PAYLOAD" }, "report.refused"],
];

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
          report: null,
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
      report: null,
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

  it.each(FAULTS)(
    "carries the report %j under the connection's sentence while offline",
    (reportStatus, report) => {
      expect(standingOf({ connectionState: "offline", reportStatus })).toEqual({
        tone: "warning",
        square: "notDelivered",
        sentence: "connection.offline",
        report,
        action: null,
      });
    },
  );

  it.each(FAULTS)(
    "carries the report %j under the connection's sentence while reconnecting",
    (reportStatus, report) => {
      expect(
        standingOf({ connectionState: "reconnecting", reportStatus }),
      ).toEqual({
        tone: "quiet",
        square: "pending",
        sentence: "connection.reconnecting",
        report,
        action: null,
      });
    },
  );

  it("carries the report's sentence in every state of a connection that is down", () => {
    for (const connectionState of DOWN) {
      expect(
        standingOf({
          connectionState,
          reportStatus: { kind: "permissionRefused" },
        })?.report,
      ).toBe("report.permissionRefused");
    }
  });

  it("never carries 'not delivered', which the drop itself causes", () => {
    for (const connectionState of DOWN) {
      const strip = standingOf({
        connectionState,
        reportStatus: NOT_DELIVERED,
      });
      expect(strip).not.toBeNull();
      expect(strip?.report).toBeNull();
    }
  });

  it("never carries 'finding your position', which is no fault", () => {
    for (const connectionState of DOWN) {
      const strip = standingOf({ connectionState, reportStatus: STARTING });
      expect(strip).not.toBeNull();
      expect(strip?.report).toBeNull();
    }
  });

  it("carries none while connected, where the report is the strip's own sentence", () => {
    for (const [reportStatus, sentence] of FAULTS) {
      const strip = standingOf({ connectionState: "connected", reportStatus });
      expect(strip?.sentence).toBe(sentence);
      expect(strip?.report).toBeNull();
    }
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
      for (const [reportStatus] of [[NOT_DELIVERED], ...FAULTS]) {
        const strip = standingOf({ connectionState, reportStatus });
        expect(strip === null ? "" : say(strip.sentence)).not.toBe("");
        if (strip?.report != null) {
          expect(say(strip.report)).not.toBe("");
        }
      }
    }
  });
});
