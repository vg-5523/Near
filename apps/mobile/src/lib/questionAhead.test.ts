/**
 * Tests of whether the system's location question is still ahead, which the
 * room page's first screen stands for: the rule read from the location
 * library's answer on each platform, and the read itself, which a made-up
 * position skips and which a failed or late answer takes as ahead.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PERMISSION_READ_WAIT_MS,
  isQuestionAhead,
  wouldSystemAsk,
  type QuestionSources,
} from "./positionSource";

const NEVER_ASKED = {
  granted: false,
  status: "undetermined",
  canAskAgain: true,
};
const GRANTED = { granted: true, status: "granted", canAskAgain: true };
const REFUSED_MAY_ASK = { granted: false, status: "denied", canAskAgain: true };
const REFUSED_FOR_GOOD = {
  granted: false,
  status: "denied",
  canAskAgain: false,
};

describe("wouldSystemAsk", () => {
  it("asks while the permission has never been asked, on every platform", () => {
    for (const platform of ["android", "ios", "web"]) {
      expect(wouldSystemAsk(NEVER_ASKED, platform)).toBe(true);
    }
  });

  it("never asks once the permission is granted", () => {
    for (const platform of ["android", "ios", "web"]) {
      expect(wouldSystemAsk(GRANTED, platform)).toBe(false);
    }
  });

  it("asks again after a refusal only where the library says it can, and never in a browser", () => {
    expect(wouldSystemAsk(REFUSED_MAY_ASK, "android")).toBe(true);
    expect(wouldSystemAsk(REFUSED_FOR_GOOD, "android")).toBe(false);
    expect(wouldSystemAsk(REFUSED_FOR_GOOD, "ios")).toBe(false);
    // The library's web answer for a blocked browser says it can ask again.
    expect(wouldSystemAsk(REFUSED_MAY_ASK, "web")).toBe(false);
  });
});

/** Sources with no made-up position and a device whose answer is `answer`, counting reads and failures. */
function sourcesWith(answer: () => Promise<boolean>): QuestionSources & {
  readonly reads: () => number;
  readonly failures: unknown[];
} {
  let reads = 0;
  const failures: unknown[] = [];
  return {
    address: null,
    saved: null,
    device: {
      wouldAsk: () => {
        reads += 1;
        return answer();
      },
      failed(error) {
        failures.push(error);
      },
    },
    reads: () => reads,
    failures,
  };
}

describe("isQuestionAhead", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("is what the device says while no made-up position is set", async () => {
    await expect(
      isQuestionAhead(sourcesWith(() => Promise.resolve(true))),
    ).resolves.toBe(true);
    await expect(
      isQuestionAhead(sourcesWith(() => Promise.resolve(false))),
    ).resolves.toBe(false);
  });

  it("is never ahead with the address's or the saved made-up position, and the device is not read", async () => {
    const here = { lat: 48.8566, lng: 2.3522 };
    for (const madeUp of [
      { address: here, saved: null },
      { address: null, saved: { position: here, accuracyM: null } },
    ]) {
      const sources = sourcesWith(() => Promise.resolve(true));
      await expect(isQuestionAhead({ ...sources, ...madeUp })).resolves.toBe(
        false,
      );
      expect(sources.reads()).toBe(0);
    }
  });

  it("takes a failed read as ahead, and tells the device", async () => {
    const failure = new Error("no permissions API");
    const sources = sourcesWith(() => Promise.reject(failure));
    await expect(isQuestionAhead(sources)).resolves.toBe(true);
    expect(sources.failures).toEqual([failure]);
  });

  it("takes a read that does not come in time as ahead", async () => {
    vi.useFakeTimers();
    const asked = isQuestionAhead(
      sourcesWith(() => new Promise<boolean>(() => undefined)),
    );
    await vi.advanceTimersByTimeAsync(PERMISSION_READ_WAIT_MS);
    await expect(asked).resolves.toBe(true);
  });
});
