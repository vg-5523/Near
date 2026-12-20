import type { Reaction } from "@proximity/shared/protocol";
import { describe, expect, it } from "vitest";
import {
  changedReactions,
  reactionFaultOf,
  reactionOf,
  reactionsShown,
  toldReactions,
  withReaction,
} from "./reactions";

const ALL: readonly Reaction[] = [
  { emoji: "👍", memberKeys: ["a"] },
  { emoji: "😂", memberKeys: ["b", "c", "d"] },
  { emoji: "🔥", memberKeys: ["e"] },
];

describe("the reactions kept", () => {
  it("changes one message's, and forgets a message with none left", () => {
    const told = toldReactions([{ messageId: "1", reactions: ALL }]);
    const one: readonly Reaction[] = [{ emoji: "👍", memberKeys: ["a"] }];
    const changed = changedReactions(told, {
      messageId: "2",
      reactions: one,
    });
    expect([...changed]).toEqual([
      ["1", ALL],
      ["2", one],
    ]);
    expect([
      ...changedReactions(changed, { messageId: "1", reactions: [] }).keys(),
    ]).toEqual(["2"]);
  });
});

describe("withReaction", () => {
  it("moves a member's one reaction to another emoji, and takes it back", () => {
    const moved = withReaction(ALL, "a", "😂");
    expect(moved).toEqual([
      { emoji: "😂", memberKeys: ["b", "c", "d", "a"] },
      { emoji: "🔥", memberKeys: ["e"] },
    ]);
    expect(reactionOf(moved, "a")).toBe("😂");
    expect(reactionOf(withReaction(moved, "a", null), "a")).toBe(null);
    expect(withReaction([], "a", "🍕")).toEqual([
      { emoji: "🍕", memberKeys: ["a"] },
    ]);
    expect(withReaction(ALL, "a", "👍")).toBe(ALL);
  });
});

describe("reactionsShown", () => {
  it("puts the most used first and, of two as used, the earlier", () => {
    const shown = reactionsShown(ALL, new Set());
    expect(shown.map(({ emoji }) => emoji)).toEqual(["😂", "👍", "🔥"]);
  });

  it("spec 015 case 7: leaves out whoever is silenced, and an emoji only they used", () => {
    expect(reactionsShown(ALL, new Set(["a", "b", "c", "d"]))).toEqual([
      { emoji: "🔥", memberKeys: ["e"] },
    ]);
  });
});

describe("reactionFaultOf", () => {
  it("tells why a reaction did not go through, and nothing when it did", () => {
    expect(
      reactionFaultOf({ isDelivered: true, reply: { ok: true, data: {} } }),
    ).toBeNull();
    expect(reactionFaultOf({ isDelivered: false })).toBe(
      "reaction.notAnswered",
    );
    const refused = (
      code: "TOO_FAST" | "NO_SUCH_MESSAGE" | "NOT_EMOJI" | "INTERNAL",
    ) => reactionFaultOf({ isDelivered: true, reply: { ok: false, code } });
    expect(refused("TOO_FAST")).toBe("reaction.tooFast");
    expect(refused("NO_SUCH_MESSAGE")).toBe("reaction.gone");
    expect(refused("NOT_EMOJI")).toBe("reaction.notEmoji");
    expect(refused("INTERNAL")).toBe("reaction.notTaken");
  });
});
