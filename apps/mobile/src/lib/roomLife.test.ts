/** The small rules of waving, of the room's pulse, of lighting up and of the ready-made polls. */

import type { LightState } from "@proximity/shared/protocol";
import { MAX_PULSE_MESSAGES } from "@proximity/shared/protocol";
import { describe, expect, it } from "vitest";
import { say } from "../wording";
import { lightFaultOf, lightHeard } from "./light";
import { readyToAsk } from "./pollBook";
import { pulseSentence } from "./pulse";
import { READY_POLLS, readyPoll, readyPollsWithin } from "./readyPolls";
import { waveFaultOf } from "./waves";

const DONE = { isDelivered: true, reply: { ok: true, data: {} } } as const;
const LOST = { isDelivered: false } as const;

describe("waveFaultOf", () => {
  it("tells why a wave did not go through, and nothing when it did", () => {
    expect(waveFaultOf(DONE)).toBeNull();
    expect(waveFaultOf(LOST)).toBe("wave.notAnswered");
    const refused = (code: "TOO_SOON" | "WRONG_ROOM") =>
      waveFaultOf({ isDelivered: true, reply: { ok: false, code } });
    expect(refused("TOO_SOON")).toBe("wave.tooSoon");
    expect(refused("WRONG_ROOM")).toBe("wave.notTaken");
  });
});

describe("pulseSentence", () => {
  const WINDOW = 600_000;
  const pulse = (messages: number) => ({
    roomId: "1-7",
    messages,
    windowMs: WINDOW,
  });

  it("counts the messages, and for none says so by how long the room has stood", () => {
    expect(pulseSentence(pulse(1), 0)).toBe("pulse.lately");
    expect(pulseSentence(pulse(0), WINDOW - 1)).toBe("pulse.new");
    expect(pulseSentence(pulse(0), WINDOW)).toBe("pulse.quiet");
  });

  it("is said for one, for some and for more than are counted", () => {
    const said = (messages: number) => say("pulse.lately", pulse(messages));
    expect(said(1)).toBe("1 message in the last 10 minutes.");
    expect(said(14)).toBe("14 messages in the last 10 minutes.");
    expect(said(MAX_PULSE_MESSAGES)).toBe(
      "More than 998 messages in the last 10 minutes.",
    );
  });
});

describe("a light", () => {
  const STATE: LightState = {
    roomId: "1-7",
    isOn: true,
    light: {
      id: "1-1",
      from: { memberKey: "m2", nickname: "Merry Wren" },
      colour: null,
      isLit: true,
      count: 2,
      isYours: false,
      endsAtMs: 60_000,
    },
    last: null,
    nextAtMs: 600_000,
    litMs: 60_000,
  };

  it("is not heard of when somebody silenced asked for it, unless the reader is in it", () => {
    const silenced = new Set(["m2"]);
    expect(lightHeard(STATE, new Set(["m3"]))).toBe(STATE);
    expect(lightHeard(STATE, silenced)).toEqual({ ...STATE, light: null });
    const light = { ...STATE.light, isYours: true } as LightState["light"];
    expect(lightHeard({ ...STATE, light }, silenced)?.light).toBe(light);
    expect(lightHeard(null, silenced)).toBeNull();
  });

  it("tells why an ask or an answer did not go through, and nothing when it did", () => {
    expect(lightFaultOf(DONE)).toBeNull();
    expect(lightFaultOf(LOST)).toBe("light.notAnswered");
    const refused = (code: "ENDED" | "ALREADY_ASKED" | "TOO_SOON" | "OFF") =>
      lightFaultOf({ isDelivered: true, reply: { ok: false, code } });
    expect(refused("ENDED")).toBe("light.ended");
    expect(refused("ALREADY_ASKED")).toBe("light.alreadyAsked");
    expect(refused("TOO_SOON")).toBe("light.tooSoon");
    expect(refused("OFF")).toBe("light.notTaken");
  });
});

describe("the ready-made polls", () => {
  it("are each ready to ask as they are", () => {
    expect(READY_POLLS).toHaveLength(5);
    for (const poll of READY_POLLS) {
      const { question, answers } = readyPoll(poll);
      expect(readyToAsk(question, answers), poll).toBe(true);
      expect(answers, poll).toHaveLength(3);
    }
  });

  it("are offered only as far as the server takes them", () => {
    const limits = {
      maxOptions: 4,
      questionMax: 140,
      answerMax: 40,
    } as Parameters<typeof readyPollsWithin>[0];
    expect(readyPollsWithin(undefined)).toEqual(READY_POLLS);
    expect(readyPollsWithin(limits)).toEqual(READY_POLLS);
    expect(
      readyPollsWithin({ ...limits, answerMax: 14 } as typeof limits),
    ).toEqual(["loud", "hungry", "staying"]);
  });
});

describe("chat.waves", () => {
  const said = (
    count: number,
    isReaderIn: boolean,
    first: string | null = "Keen Stork",
    second: string | null = "Merry Wren",
  ) => say("chat.waves", { count, first, second, isReaderIn });

  it("names one or two, counts more, and says when the reader is among them", () => {
    expect(said(1, false)).toBe("Keen Stork waved.");
    expect(said(2, false)).toBe("Keen Stork and Merry Wren waved.");
    expect(said(3, false)).toBe("3 people waved.");
    expect(said(1, true, null, null)).toBe("You waved.");
    expect(said(2, true, "Keen Stork", null)).toBe("You and Keen Stork waved.");
    expect(said(4, true)).toBe("You and 3 others waved.");
  });
});
