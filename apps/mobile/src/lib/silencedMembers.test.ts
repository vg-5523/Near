import { describe, expect, it } from "vitest";
import type {
  ClosedPoll,
  OpenPoll,
  PollsState,
} from "@proximity/shared/protocol";
import type { LogEntry } from "./messageLog";
import {
  NOBODY_SILENCED,
  closingsHeard,
  entriesHeard,
  pollsHeard,
} from "./silencedMembers";

const SILENCED = new Set(["m2"]);

function text(id: string, memberKey: string): LogEntry {
  return {
    kind: "delivered",
    isOwn: false,
    message: {
      id,
      sentAtMs: 1,
      roomId: "1-7",
      memberKey,
      nickname: "Kind Owl",
      text: id,
      token: id,
    },
  };
}

function voice(id: string, memberKey: string): LogEntry {
  return {
    kind: "voice",
    isOwn: false,
    isGone: false,
    memo: {
      memoId: id,
      roomId: "1-7",
      memberKey,
      nickname: "Kind Owl",
      sentAtMs: 1,
      durationMs: 1_000,
      bars: [],
      sizeBytes: 1,
      expiresAtMs: 2,
    },
  };
}

function marker(
  key: string,
  value: Extract<LogEntry, { kind: "marker" }>["marker"],
): LogEntry {
  return { kind: "marker", key, marker: value };
}

function shout(key: string, memberKey: string | null): LogEntry {
  return marker(key, {
    code: "shout",
    text: key,
    sentAtMs: 1,
    from: memberKey === null ? null : { memberKey, nickname: "Kind Owl" },
  });
}

function pollLine(pollId: string, creator: string): LogEntry {
  return marker(pollId, {
    code: "pollOpened",
    pollId,
    question: "Where?",
    creator,
  });
}

describe("entriesHeard", () => {
  it("leaves out every kind of line the silenced member made, and no other", () => {
    const kept: readonly LogEntry[] = [
      text("their text", "m3"),
      voice("their memo", "m3"),
      shout("their shout", "m3"),
      shout("a shout from another room", null),
      pollLine("their poll", "m3"),
      marker("joined", { code: "roomJoined", count: 2 }),
      { kind: "pending", token: "mine", text: "mine", roomId: "1-7" },
    ];
    const dropped: readonly LogEntry[] = [
      text("text", "m2"),
      voice("memo", "m2"),
      shout("shout", "m2"),
      pollLine("poll", "m2"),
    ];
    const entries = kept.flatMap((entry, i) => {
      const other = dropped[i];
      return other === undefined ? [entry] : [other, entry];
    });
    expect(entriesHeard(entries, SILENCED)).toEqual(kept);
  });

  it("leaves the silenced member's light out, and their wave out of a line of waves, which goes when it was theirs alone", () => {
    const waves = (key: string, ...memberKeys: readonly string[]) =>
      marker(key, {
        code: "waves",
        wavers: memberKeys.map((memberKey) => ({
          memberKey,
          nickname: "Kind Owl",
        })),
      });
    const light = (key: string, memberKey: string) =>
      marker(key, {
        code: "light",
        lightId: key,
        from: { memberKey, nickname: "Kind Owl" },
        stage: "asking",
        most: 0,
      });
    const untouched = waves("c", "m3");
    const heard = entriesHeard(
      [
        waves("a", "m2"),
        waves("b", "m2", "m3"),
        untouched,
        light("d", "m2"),
        light("e", "m3"),
      ],
      SILENCED,
    );
    expect(heard).toEqual([waves("b", "m3"), untouched, light("e", "m3")]);
    expect(heard[1]).toBe(untouched);
  });

  it("returns the same lines when nobody's are left out", () => {
    const entries = [text("a", "m3")];
    expect(entriesHeard(entries, SILENCED)).toBe(entries);
    expect(entriesHeard(entries, NOBODY_SILENCED)).toBe(entries);
  });
});

describe("pollsHeard and closingsHeard", () => {
  const open = (pollId: string, creator: string) =>
    ({ pollId, creator }) as OpenPoll;

  it("leave out the silenced member's polls, and return the same value when there is none", () => {
    const state = {
      roomId: "1-7",
      polls: [open("a", "m2"), open("b", "m3")],
    } as unknown as PollsState;
    const heard = pollsHeard(state, SILENCED);
    expect(heard?.polls.map(({ pollId }) => pollId)).toEqual(["b"]);
    expect(pollsHeard(heard, SILENCED)).toBe(heard);
    expect(pollsHeard(null, SILENCED)).toBeNull();

    const closings = [
      { pollId: "a", creator: "m2" },
      { pollId: "b", creator: "m3" },
    ] as unknown as readonly ClosedPoll[];
    const told = closingsHeard(closings, SILENCED);
    expect(told.map(({ pollId }) => pollId)).toEqual(["b"]);
    expect(closingsHeard(told, SILENCED)).toBe(told);
  });
});
