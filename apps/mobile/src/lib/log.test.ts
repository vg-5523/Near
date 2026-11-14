/**
 * Tests of the app's logging module: the private fields it drops.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { log } from "./log";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("log", () => {
  it("drops a private field whatever its letter case, at any depth", () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);
    log.child({ module: "test" }).info("something happened", {
      userId: "usr_secret_9f2",
      USERID: "usr_secret_9f2",
      nested: { Lat: 48.8566, lng: 2.3522, Text: "hello", count: 2 },
    });
    expect(info).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith("something happened", {
      module: "test",
      nested: { count: 2 },
    });
  });
});
