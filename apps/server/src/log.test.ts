/**
 * Tests of the server's log line format.
 */

import { describe, expect, it } from "vitest";
import { createLogger } from "./log.ts";

function linesOf(
  write: (log: ReturnType<typeof createLogger>) => void,
): unknown[] {
  const lines: string[] = [];
  write(
    createLogger({
      clock: { now: () => 1_000 },
      level: "trace",
      sink: (line) => lines.push(line),
    }),
  );
  return lines.map((line): unknown => JSON.parse(line));
}

describe("createLogger", () => {
  it("keeps the line's own level, time and message over fields of the same names", () => {
    expect(
      linesOf((log) => {
        log.info("what happened", { level: "x", time: 2, msg: "y", count: 3 });
      }),
    ).toEqual([{ level: "info", time: 1_000, msg: "what happened", count: 3 }]);
  });

  it("drops a never-logged field in any letter case and at any depth", () => {
    expect(
      linesOf((log) => {
        log.child({ USERID: "secret" }).warn("planted", {
          nested: [{ Lat: 1, Position: { lng: 2 }, kept: true }],
        });
      }),
    ).toEqual([
      { level: "warn", time: 1_000, msg: "planted", nested: [{ kept: true }] },
    ]);
  });

  it("writes nothing below its level", () => {
    const lines: string[] = [];
    const log = createLogger({
      clock: { now: () => 0 },
      level: "info",
      sink: (line) => lines.push(line),
    });
    log.debug("quiet");
    expect(lines).toEqual([]);
  });
});
