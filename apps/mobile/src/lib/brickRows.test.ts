import { describe, expect, it } from "vitest";
import { brickPlace } from "./brickRows";
import type { MessageRow, TranscriptRow } from "./transcriptRows";

const T = 1_794_387_600_000;

function message(key: string, more: Partial<MessageRow> = {}): MessageRow {
  return {
    kind: "message",
    key,
    listKey: key,
    sender: "m2",
    isOwn: false,
    isHead: false,
    isDense: false,
    name: "Plucky Wombat",
    figure: 1,
    sentAtMs: T,
    isTimeShown: false,
    text: "hello",
    voiceMs: null,
    voiceBars: null,
    voicePhase: null,
    state: null,
    stateSentence: null,
    tryAgainWord: null,
    beforeJoin: null,
    ...more,
  };
}

const silence: TranscriptRow = {
  kind: "silence",
  key: "silence:b",
  ticks: 2,
  beforeJoin: null,
};

describe("where a row stands", () => {
  it("shows the time over a first message, and no other", () => {
    const rows = [
      message("a", { isHead: true, isTimeShown: true }),
      message("b", { sentAtMs: T + 1 }),
    ];
    expect(brickPlace(rows, 0)).toEqual({ isHead: true, timeAtMs: T });
    expect(brickPlace(rows, 1)).toEqual({ isHead: false, timeAtMs: null });
  });

  it("shows a gap's time in the gap and not again over the message after it", () => {
    const rows = [
      message("a"),
      silence,
      message("b", { isHead: true, isTimeShown: true, sentAtMs: T + 9 }),
    ];
    expect(brickPlace(rows, 1).timeAtMs).toBe(T + 9);
    expect(brickPlace(rows, 2)).toEqual({ isHead: true, timeAtMs: null });
  });

  it("gives a voice note a run of its own, and the message after it another", () => {
    const rows = [
      message("a", { isHead: true }),
      message("b", { voicePhase: "ready" }),
      message("c"),
      message("d"),
    ];
    expect(rows.map((_, i) => brickPlace(rows, i).isHead)).toEqual([
      true,
      true,
      true,
      false,
    ]);
  });

  it("has no time for a gap with nothing after it, or a row that is not there", () => {
    expect(brickPlace([message("a"), silence], 1).timeAtMs).toBeNull();
    expect(brickPlace([], 0)).toEqual({ isHead: false, timeAtMs: null });
  });
});
