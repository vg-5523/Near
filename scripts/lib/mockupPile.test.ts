/**
 * Tests of the reader of drawn piles, on parts made here in the shapes the
 * mockup's script draws, since the gate reads nothing outside the repository.
 */

import { describe, expect, it } from "vitest";
import { makeDocument, type StandInElement } from "./mockup.ts";
import { readPile, readPiles, requirePiles } from "./mockupPile.ts";

const document = makeDocument();

function part(
  className: string,
  style: Record<string, string>,
): StandInElement {
  const element = document.createElement("div");
  element.className = className;
  Object.assign(element.style, style);
  return element;
}

function rect(left: number, top: number, width: number, height: number) {
  return {
    left: `${String(left)}px`,
    top: `${String(top)}px`,
    width: `${String(width)}px`,
    height: `${String(height)}px`,
  };
}

/** A pile of 12 as the script draws it at the head: one course of 3, then nine bricks. */
function pileOfTwelve(where = "head"): StandInElement {
  const pile = part(`e-pile e-pile-${where}`, { height: "23px" });
  pile.setAttribute("data-place", "1 courses/9 bricks");
  pile.setAttribute("data-messages", "12");
  pile.appendChild(part("e-course", rect(0, 2, 4, 2)));
  const looks = ["e-c0", "e-c1", "e-c2", "e-brick-own", "e-brick-dropped"];
  for (let i = 0; i < 9; i += 1) {
    const place = (i + 3) % 9;
    pile.appendChild(
      part(
        `e-brick ${looks[i % looks.length] ?? ""}`,
        rect((place % 3) * 5, 7 + Math.floor(place / 3) * 5, 4, 4),
      ),
    );
  }
  return pile;
}

describe("readPile", () => {
  it("reads the count, the height, the courses and each brick's rectangle and look, in the order drawn", () => {
    const read = readPile(pileOfTwelve());
    expect(read.messages).toBe(12);
    expect(read.height).toBe(23);
    expect(read.courses).toEqual([[0, 2, 4, 2]]);
    expect(read.bricks.slice(0, 5)).toEqual([
      [0, 12, 4, 4, "c0"],
      [5, 12, 4, 4, "c1"],
      [10, 12, 4, 4, "c2"],
      [0, 17, 4, 4, "own"],
      [5, 17, 4, 4, "dropped"],
    ]);
    expect(read.bricks).toHaveLength(9);
  });

  it("refuses a part of the exact count, naming it", () => {
    const pile = pileOfTwelve();
    pile.appendChild(part("e-slab", rect(0, 0, 4, 7)));
    expect(() => readPile(pile)).toThrow('class "e-slab"');
  });

  it("refuses a course after a brick", () => {
    const pile = pileOfTwelve();
    pile.appendChild(part("e-course", rect(0, 30, 2, 2)));
    expect(() => readPile(pile)).toThrow("a course after a brick");
  });

  it("refuses a brick with no look, or two", () => {
    const bare = pileOfTwelve();
    bare.appendChild(part("e-brick", rect(0, 0, 4, 4)));
    expect(() => readPile(bare)).toThrow("names 0 of the looks");
    const both = pileOfTwelve();
    both.appendChild(part("e-brick e-c1 e-brick-own", rect(0, 0, 4, 4)));
    expect(() => readPile(both)).toThrow("names 2 of the looks");
  });

  it("refuses a part that holds something", () => {
    const pile = pileOfTwelve();
    pile.children[0]?.appendChild(part("e-mark", {}));
    expect(() => readPile(pile)).toThrow("holds something");
  });

  it("refuses a pile whose drawn pieces are not what it says", () => {
    const pile = pileOfTwelve();
    pile.setAttribute("data-place", "2 courses/9 bricks");
    expect(() => readPile(pile)).toThrow("draws 1 courses and 9 bricks");
    pile.setAttribute("data-place", "4/2/3");
    expect(() => readPile(pile)).toThrow('says "4/2/3"');
  });

  it("refuses a count that is not a whole number, a missing count or height, and an element that is not a pile", () => {
    const pile = pileOfTwelve();
    pile.setAttribute("data-messages", "about 12");
    expect(() => readPile(pile)).toThrow('counts "about 12"');
    pile.removeAttribute("data-messages");
    expect(() => readPile(pile)).toThrow("data-messages");
    const noHeight = pileOfTwelve();
    delete noHeight.style["height"];
    expect(() => readPile(noHeight)).toThrow("height");
    expect(() => readPile(part("e-overlay", {}))).toThrow(
      "not of class e-pile",
    );
  });

  it("refuses a brick with a style that is not pixels", () => {
    const pile = pileOfTwelve();
    const brick = pile.children[1];
    if (brick !== undefined) {
      brick.style["left"] = "50%";
    }
    expect(() => readPile(pile)).toThrow("not a number of pixels");
  });
});

/** A page as the script lays it: the head in the main column, the foot in the overlay and its hidden copy in the list. */
function page(options: { foot: boolean; copy: boolean }): StandInElement {
  const root = part("e-root", {});
  const main = root.appendChild(part("e-main", {}));
  const list = main.appendChild(part("e-transcript", {}));
  const foot = pileOfTwelve("foot");
  if (options.copy) {
    const spacer = list.appendChild(part("e-overlay e-overlay-spacer", {}));
    spacer
      .appendChild(part("e-overlay-gutter", {}))
      .appendChild(foot.cloneNode(true));
  }
  main.appendChild(pileOfTwelve("head"));
  if (options.foot) {
    const overlay = main.appendChild(part("e-overlay", {}));
    overlay.appendChild(part("e-overlay-gutter", {})).appendChild(foot);
  }
  return root;
}

describe("readPile, the pile's box", () => {
  it("reads a piece that touches every edge of the box, 14 wide and as high as the pile", () => {
    const pile = pileOfTwelve();
    pile.appendChild(part("e-brick e-c0", rect(10, 19, 4, 4)));
    pile.setAttribute("data-place", "1 courses/10 bricks");
    expect(readPile(pile).bricks.at(-1)).toEqual([10, 19, 4, 4, "c0"]);
  });

  for (const [side, at] of [
    ["left below 0", rect(-1, 7, 4, 4)],
    ["top below 0", rect(0, -1, 4, 4)],
    ["right past 14", rect(11, 7, 4, 4)],
    ["bottom past the height", rect(0, 20, 4, 4)],
  ] as const) {
    it(`refuses a brick whose ${side}, naming it`, () => {
      const pile = pileOfTwelve();
      pile.appendChild(part("e-brick e-c0", at));
      pile.setAttribute("data-place", "1 courses/10 bricks");
      expect(() => readPile(pile)).toThrow(
        `'s brick at [${[at.left, at.top, at.width, at.height].map((v) => v.replace("px", "")).join(", ")}] lies outside the pile's box, 14 wide and 23 high`,
      );
    });
  }

  it("refuses a course longer than the box", () => {
    const pile = part("e-pile e-pile-head", { height: "23px" });
    pile.appendChild(part("e-course", rect(0, 2, 15, 2)));
    expect(() => readPile(pile)).toThrow(
      "course at [0, 2, 15, 2] lies outside",
    );
  });

  it("refuses a pile that draws no brick", () => {
    const pile = part("e-pile e-pile-head", { height: "9px" });
    pile.setAttribute("data-place", "1 courses/0 bricks");
    pile.setAttribute("data-messages", "10");
    pile.appendChild(part("e-course", rect(0, 2, 14, 2)));
    expect(() => readPile(pile)).toThrow("draws no brick");
  });
});

describe("readPiles", () => {
  it("reads the head and the foot shown, and checks the hidden copy against it", () => {
    const piles = readPiles(page({ foot: true, copy: true }));
    expect(piles.head?.messages).toBe(12);
    expect(piles.foot).toEqual(piles.head);
  });

  it("gives null for a pile not drawn", () => {
    const root = part("e-root", {});
    expect(readPiles(root)).toEqual({ head: null, foot: null });
    expect(readPiles(page({ foot: false, copy: false })).foot).toBeNull();
  });

  it("refuses a foot without its hidden copy, and a copy without the foot", () => {
    expect(() => readPiles(page({ foot: true, copy: false }))).toThrow(
      "without its hidden copy",
    );
    expect(() => readPiles(page({ foot: false, copy: true }))).toThrow(
      "without its hidden copy",
    );
  });

  it("refuses a hidden copy that differs from the foot shown", () => {
    const root = page({ foot: true, copy: true });
    const copy = root
      .querySelector(".e-overlay-spacer")
      ?.querySelector(".e-pile");
    copy?.setAttribute("data-messages", "13");
    expect(() => readPiles(root)).toThrow("not the foot's pile shown");
  });

  it("refuses two heads", () => {
    const root = page({ foot: false, copy: false });
    root.appendChild(pileOfTwelve("head"));
    expect(() => readPiles(root)).toThrow("2 head piles");
  });

  it("refuses a pile that is neither the head's nor the foot's, or both", () => {
    const root = part("e-root", {});
    root.appendChild(part("e-pile", {}));
    expect(() => readPiles(root)).toThrow(
      "not one of e-pile-head, e-pile-foot",
    );
    const both = part("e-root", {});
    both.appendChild(part("e-pile e-pile-head e-pile-foot", {}));
    expect(() => readPiles(both)).toThrow(
      "not one of e-pile-head, e-pile-foot",
    );
  });
});

describe("readPiles, more than one of a kind", () => {
  it("refuses two foot piles shown", () => {
    const root = page({ foot: true, copy: true });
    const overlay = root.appendChild(part("e-overlay", {}));
    overlay.appendChild(pileOfTwelve("foot"));
    expect(() => readPiles(root)).toThrow("2 foot piles");
  });

  it("refuses two hidden copies of the foot's", () => {
    const root = page({ foot: true, copy: true });
    const spacer = root.appendChild(part("e-overlay e-overlay-spacer", {}));
    spacer.appendChild(pileOfTwelve("foot"));
    expect(() => readPiles(root)).toThrow("2 hidden copies");
  });
});

describe("requirePiles", () => {
  const read = readPile(pileOfTwelve());
  const both = { head: read, foot: read };
  const headOnly = { head: read, foot: null };

  it("passes a head for the newest and for the last line, and a foot when a line stands below the view", () => {
    expect(requirePiles(headOnly, 12, null)).toBe(headOnly);
    expect(requirePiles(headOnly, 12, 11)).toBe(headOnly);
    expect(requirePiles(both, 12, 10)).toBe(both);
    expect(requirePiles({ head: null, foot: null }, 0, null)).toEqual({
      head: null,
      foot: null,
    });
  });

  it("refuses a page with lines and no head", () => {
    expect(() => requirePiles({ head: null, foot: read }, 12, 0)).toThrow(
      "no head pile for 12 lines seen from 0",
    );
  });

  it("refuses no foot when a line stands below the view, and a foot when none does", () => {
    expect(() => requirePiles(headOnly, 12, 3)).toThrow(
      "no foot pile for 12 lines seen from 3",
    );
    expect(() => requirePiles(both, 12, null)).toThrow(
      "a foot pile for 12 lines seen from null",
    );
    expect(() => requirePiles(both, 12, 11)).toThrow("a foot pile");
  });
});
