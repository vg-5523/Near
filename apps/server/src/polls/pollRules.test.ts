/**
 * Tests of who may open a poll and what its texts must be (spec 005, rules 1,
 * 2, 10 and 11, defaults a and k), in the order the refusals are given.
 */

import { describe, expect, it } from "vitest";
import { STARTING_POLL_CONFIG } from "./pollConfig.ts";
import {
  carriedInto,
  closeRefusal,
  createRefusal,
  draftRefusal,
  tidyDraft,
  voteRefusal,
} from "./pollRules.ts";

const config = STARTING_POLL_CONFIG;
const ok = tidyDraft("Where?", ["here", "there"]);

describe("draftRefusal", () => {
  it("refuses each fault with its own code", () => {
    const cases: [string, readonly string[], string | null][] = [
      ["Where?", ["here", "there"], null],
      ["", ["here", "there"], "QUESTION_EMPTY"],
      ["   ", ["here", "there"], "QUESTION_EMPTY"],
      ["q".repeat(121), ["here", "there"], "QUESTION_TOO_LONG"],
      ["Where?", ["here"], "TOO_FEW_ANSWERS"],
      ["Where?", ["1", "2", "3", "4", "5"], "TOO_MANY_ANSWERS"],
      ["Where?", ["here", " "], "ANSWER_EMPTY"],
      ["Where?", ["here", "t".repeat(41)], "ANSWER_TOO_LONG"],
      ["Where?", ["Yes", "yes "], "ANSWERS_REPEATED"],
    ];
    for (const [question, answers, code] of cases) {
      expect(draftRefusal(tidyDraft(question, answers), config), question).toBe(
        code,
      );
    }
  });

  it("counts code points, after the spaces at either end are dropped", () => {
    const pizza = "\u{1F355}";
    expect(
      draftRefusal(tidyDraft(`  ${pizza.repeat(120)}  `, ["a1", "b1"]), config),
    ).toBe(null);
    expect(
      draftRefusal(tidyDraft(pizza.repeat(121), ["a1", "b1"]), config),
    ).toBe("QUESTION_TOO_LONG");
    expect(
      draftRefusal(tidyDraft("Where?", ["x".repeat(40), " y "]), config),
    ).toBe(null);
  });

  it("tells the question before the answers, and their number before each one (default k)", () => {
    expect(draftRefusal(tidyDraft("", ["only"]), config)).toBe(
      "QUESTION_EMPTY",
    );
    expect(
      draftRefusal(tidyDraft("Where?", ["", "", "", "", ""]), config),
    ).toBe("TOO_MANY_ANSWERS");
    expect(
      draftRefusal(tidyDraft("Where?", ["", "x".repeat(41)]), config),
    ).toBe("ANSWER_EMPTY");
  });
});

describe("createRefusal", () => {
  it("tells a poll of the member's own before a full room, and both before the texts (default k)", () => {
    const three = [
      { creator: "m1", answers: [] },
      { creator: "m2", answers: [] },
      { creator: "m3", answers: [] },
    ];
    const bad = tidyDraft("", []);
    expect(
      createRefusal({ open: three, memberKey: "m2", draft: bad, config }),
    ).toBe("ALREADY_OPEN");
    expect(
      createRefusal({ open: three, memberKey: "m9", draft: bad, config }),
    ).toBe("ROOM_FULL");
    expect(
      createRefusal({
        open: three.slice(1),
        memberKey: "m9",
        draft: bad,
        config,
      }),
    ).toBe("QUESTION_EMPTY");
    expect(
      createRefusal({
        open: three.slice(1),
        memberKey: "m9",
        draft: ok,
        config,
      }),
    ).toBe(null);
  });

  it("stays full above the limit, as after a merge (default e)", () => {
    const four = ["m1", "m2", "m3", "m4"].map((creator) => ({
      creator,
      answers: [],
    }));
    expect(
      createRefusal({ open: four, memberKey: "m9", draft: ok, config }),
    ).toBe("ROOM_FULL");
  });
});

describe("voteRefusal and closeRefusal", () => {
  const poll = { creator: "m1", answers: ["here", "there"] };
  it("refuse a poll that is not open, an answer past the last, and another member's close", () => {
    expect(voteRefusal(null, 0)).toBe("CLOSED");
    expect(voteRefusal(poll, 2)).toBe("NO_SUCH_ANSWER");
    expect(voteRefusal(poll, 1)).toBe(null);
    expect(closeRefusal(null, "m1")).toBe("CLOSED");
    expect(closeRefusal(poll, "m2")).toBe("NOT_YOURS");
    expect(closeRefusal(poll, "m1")).toBe(null);
  });
});

describe("characters a person cannot see (default a, the lead's correction)", () => {
  // Soft hyphen, zero-width space, non-joiner and joiner, word joiner, and the byte-order mark.
  const unseen = "\u00AD\u200B\u200C\u200D\u2060\uFEFF";

  it("counts a question or an answer made only of them as blank", () => {
    expect(draftRefusal(tidyDraft(` ${unseen} `, ["a1", "b1"]), config)).toBe(
      "QUESTION_EMPTY",
    );
    expect(draftRefusal(tidyDraft("Where?", ["a1", unseen]), config)).toBe(
      "ANSWER_EMPTY",
    );
  });

  it("counts two answers that differ only by them as the same", () => {
    expect(draftRefusal(tidyDraft("Where?", ["a1", "a\u200B1"]), config)).toBe(
      "ANSWERS_REPEATED",
    );
    expect(draftRefusal(tidyDraft("Where?", ["a1", "\uFEFFA1 "]), config)).toBe(
      "ANSWERS_REPEATED",
    );
  });
});

describe("carriedInto (rule 7, default h)", () => {
  const move = (from: string | null, to: string | null) => ({ from, to });

  it("is the one room every member who left the ended room entered", () => {
    expect(
      carriedInto("B", [move("B", "A"), move("B", "A"), move("C", "A")]),
    ).toBe("A");
  });

  it("is null when one of them went elsewhere or to no room", () => {
    expect(carriedInto("B", [move("B", "A"), move("B", "C")])).toBeNull();
    expect(carriedInto("B", [move("B", "A"), move("B", null)])).toBeNull();
    expect(carriedInto("B", [move("B", null)])).toBeNull();
  });

  it("is null when nobody left the room at this calculation", () => {
    expect(carriedInto("B", [move("C", "A")])).toBeNull();
  });
});

describe("a byte-order mark inside a text", () => {
  it("counts two answers that differ only by one in the middle as the same", () => {
    expect(
      draftRefusal(tidyDraft("Where?", ["ab1", "a\uFEFFb1"]), config),
    ).toBe("ANSWERS_REPEATED");
  });
});

describe("characters a poll's text may not hold", () => {
  const tab = String.fromCodePoint(0x09);
  const lineFeed = String.fromCodePoint(0x0a);
  const override = String.fromCodePoint(0x202e);

  it("drops a line break or a tab at either end with the spaces, and keeps one inside", () => {
    expect(
      tidyDraft(` Where?${lineFeed} `, [`${tab}here `, `th${tab}ere`]),
    ).toEqual({
      question: "Where?",
      answers: ["here", `th${tab}ere`],
    });
  });

  it("takes a draft whose only line breaks and tabs are at the ends, and refuses one with them inside", () => {
    expect(
      draftRefusal(
        tidyDraft(`${lineFeed}Where?${lineFeed}`, [
          `here${tab}`,
          `${tab}there`,
        ]),
        config,
      ),
    ).toBeNull();
    expect(
      draftRefusal(tidyDraft(`Wh${lineFeed}ere?`, ["here", "there"]), config),
    ).toBe("QUESTION_UNSHOWN_CHARACTER");
    expect(
      draftRefusal(tidyDraft(`${tab}${lineFeed}`, ["here", "there"]), config),
    ).toBe("QUESTION_EMPTY");
  });

  it("refuses them after the length of the same text, and the question before the answers (default k)", () => {
    expect(
      draftRefusal(tidyDraft(`W${override}here?`, ["here", "there"]), config),
    ).toBe("QUESTION_UNSHOWN_CHARACTER");
    expect(
      draftRefusal(
        tidyDraft(`${"q".repeat(121)}${override}`, ["here", "there"]),
        config,
      ),
    ).toBe("QUESTION_TOO_LONG");
    expect(
      draftRefusal(
        tidyDraft(`W${override}here?`, [`he${tab}re`, "there"]),
        config,
      ),
    ).toBe("QUESTION_UNSHOWN_CHARACTER");
    expect(
      draftRefusal(tidyDraft("Where?", [`he${tab}re`, "there"]), config),
    ).toBe("ANSWER_UNSHOWN_CHARACTER");
    expect(
      draftRefusal(tidyDraft("Where?", [`he${tab}re`, "a".repeat(41)]), config),
    ).toBe("ANSWER_TOO_LONG");
    expect(
      draftRefusal(tidyDraft("Where?", [`he${tab}re`, `He${tab}re`]), config),
    ).toBe("ANSWER_UNSHOWN_CHARACTER");
  });
});
