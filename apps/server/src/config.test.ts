/**
 * Tests of reading the server's settings from the environment.
 */

import { describe, expect, it } from "vitest";
import { ConfigError, parseConfig } from "./config.ts";

describe("parseConfig", () => {
  it("reads the port, the slot and the log level", () => {
    expect(
      parseConfig({ SERVER_PORT: "3101", DEV_SLOT: "1", LOG_LEVEL: "debug" }),
    ).toEqual({ port: 3101, slot: 1, logLevel: "debug" });
  });

  it("allows port 0 and leaves the slot null and the level info when unset", () => {
    expect(parseConfig({ SERVER_PORT: "0" })).toEqual({
      port: 0,
      slot: null,
      logLevel: "info",
    });
  });

  it.each([
    ["a missing port", {}],
    ["an empty port", { SERVER_PORT: "" }],
    ["a port with a sign", { SERVER_PORT: "-1" }],
    ["a fractional port", { SERVER_PORT: "3101.5" }],
    ["a port above 65535", { SERVER_PORT: "65536" }],
    ["port 8780", { SERVER_PORT: "8780" }],
    ["a slot that is not a number", { SERVER_PORT: "3101", DEV_SLOT: "one" }],
    ["an unknown log level", { SERVER_PORT: "3101", LOG_LEVEL: "loud" }],
  ])("refuses %s", (_label, env) => {
    expect(() => parseConfig(env)).toThrow(ConfigError);
  });
});
