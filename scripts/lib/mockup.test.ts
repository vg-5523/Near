/**
 * Tests of the stand-in document, of loading a mockup folder (a made-up one,
 * since the gate reads nothing outside the repository), of the generated
 * file's header and check, and of the committed table against the numbers
 * the phase 4 plan works out by hand.
 */

import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  BAR_VECTORS,
  FIGURE_TABLES,
  GAUGE_VECTORS,
  SILENCE_VECTORS,
  type FigureVector,
} from "../../apps/mobile/src/lib/lineageVectors.ts";
import { ToolError } from "./git.ts";
import {
  differences,
  headerLines,
  loadMockup,
  makeDocument,
  DIRECTION_STYLE,
  MOCKUP_SCRIPTS,
  pixels,
  readHeaderFacts,
  StandInElement,
  StandInText,
} from "./mockup.ts";

describe("the stand-in document", () => {
  const document = makeDocument();

  it("keeps a class list in className, as the script adds to both", () => {
    const element = document.createElement("div");
    element.className = "e-cell";
    element.className += " e-unit-ten";
    element.classList.add("e-cell-c", "e-cell");
    expect(element.className).toBe("e-cell e-unit-ten e-cell-c");
    expect(element.classList.contains("e-unit-ten")).toBe(true);
    expect(element.classList.contains("e-unit")).toBe(false);
  });

  it("lists child elements apart from text, and the last child of either kind", () => {
    const parent = document.createElement("p");
    const bold = parent.appendChild(document.createElement("b"));
    const text = parent.appendChild(document.createTextNode(" here."));
    expect(parent.children).toEqual([bold]);
    expect(parent.lastChild).toBe(text);
    expect(parent.textContent).toBe(" here.");
  });

  it("replaces every child when textContent is set, and adds none for empty text", () => {
    const parent = document.createElement("div");
    parent.appendChild(document.createElement("span"));
    parent.textContent = 38;
    expect(parent.childNodes).toHaveLength(1);
    expect(parent.textContent).toBe("38");
    parent.textContent = "";
    expect(parent.childNodes).toHaveLength(0);
  });

  it("moves a node appended a second time", () => {
    const first = document.createElement("div");
    const second = document.createElement("div");
    const child = first.appendChild(document.createElement("span"));
    second.appendChild(child);
    expect(first.children).toEqual([]);
    expect(second.children).toEqual([child]);
    expect(child.parentNode).toBe(second);
  });

  it("clones deep: classes, styles, attributes, text and children, apart from the original", () => {
    const original = document.createElement("div");
    original.className = "e-overlay";
    original.style["height"] = "12px";
    original.setAttribute("data-press", "send");
    const inner = original.appendChild(document.createElement("span"));
    inner.appendChild(document.createTextNode("Send"));
    const copy = original.cloneNode(true);
    expect(copy.className).toBe("e-overlay");
    expect(copy.style).toEqual({ height: "12px" });
    expect(copy.getAttribute("data-press")).toBe("send");
    expect(copy.textContent).toBe("Send");
    copy.removeAttribute("data-press");
    copy.style["height"] = "1px";
    expect(original.getAttribute("data-press")).toBe("send");
    expect(original.style["height"]).toBe("12px");
    expect(copy.children[0]).not.toBe(inner);
  });

  it("answers a class or an attribute selector in document order, below the element only", () => {
    const root = document.createElement("div");
    root.className = "e-gutter";
    const a = root.appendChild(document.createElement("div"));
    a.className = "e-gutter";
    const b = a.appendChild(document.createElement("div"));
    b.className = "e-gutter e-knot";
    b.setAttribute("data-press", "name");
    const c = root.appendChild(document.createElement("div"));
    c.setAttribute("data-press", "send");
    expect(root.querySelectorAll(".e-gutter")).toEqual([a, b]);
    expect(root.querySelector(".e-knot")).toBe(b);
    expect(root.querySelectorAll("[data-press]")).toEqual([b, c]);
    expect(root.querySelector(".e-none")).toBeNull();
  });

  it("refuses a selector it cannot answer", () => {
    const root = document.createElement("div");
    expect(() => root.querySelector("div.e-gutter")).toThrow(
      "cannot answer the selector",
    );
  });

  it("measures text only on a canvas's 2d context", () => {
    const canvas = document.createElement("canvas");
    expect(canvas.getContext("2d").measureText("abc").width).toBe(24);
    expect(() => document.createElement("div").getContext("2d")).toThrow();
    expect(() => canvas.getContext("webgl")).toThrow();
  });

  it("reads a style in pixels, null when unset, and refuses any other unit", () => {
    const element = new StandInElement("div");
    element.style["top"] = "5.913043478260869px";
    element.style["left"] = "-3px";
    element.style["bottom"] = "auto";
    expect(pixels(element, "top")).toBe(5.913043478260869);
    expect(pixels(element, "left")).toBe(-3);
    expect(pixels(element, "width")).toBeNull();
    expect(() => pixels(element, "bottom")).toThrow(ToolError);
  });

  it("makes text nodes of anything it is handed", () => {
    expect(document.createTextNode("x")).toBeInstanceOf(StandInText);
    expect(document.createTextNode(7).data).toBe("7");
  });
});

/** A made-up mockup folder: the scaffold's shape, with a frame and direction of a few lines. */
const FIXTURE: Readonly<Record<string, string>> = {
  "shared/words.js": "window.NICKNAME_WORDS = {};",
  "shared/scenes.js": `window.SCENES = [
    { name: "calm", nowMs: 0, isKeyboardOpen: false },
    { name: "breaks", nowMs: 0, isKeyboardOpen: false },
  ];`,
  "shared/check-scenes.js": `window.checkScenes = function (scenes) {
    return scenes.length === 2 ? [] : ["not two scenes"];
  };`,
  "shared/model.js": `window.pageModel = function (scene) { return { name: scene.name }; };`,
  "shared/frame.js": `window.DIRECTIONS = {};
  window.ScaffoldFrame = {
    dataHash: function (scenes) { return "0000000" + scenes.length; },
    drawFrame: function (scene, key, direction) {
      try {
        var frame = document.createElement("div");
        frame.appendChild(direction.render(window.pageModel(scene), {}));
        return { node: frame, error: null };
      } catch (caught) {
        return { node: null, error: caught.message };
      }
    },
  };`,
  "e/direction.js": `window.DIRECTIONS.e = {
    name: "fixture",
    render: function (model) {
      if (model.name === "breaks") throw new Error("the fixture breaks here");
      var page = document.createElement("div");
      page.className = "e-root";
      page.setAttribute("data-name", model.name);
      page.setAttribute("data-is-global", String(window === globalThis));
      page.style.width = (this.options && this.options.wide ? 20 : 10) + "px";
      return page;
    },
  };`,
  "e/direction.css": ".e-root { color: black; }",
};

describe("loadMockup", () => {
  let folder = "";

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "mockup-test-"));
    for (const [path, text] of Object.entries(FIXTURE)) {
      mkdirSync(dirname(join(folder, path)), { recursive: true });
      writeFileSync(join(folder, path), text);
    }
  });

  afterEach(() => {
    rmSync(folder, { recursive: true, force: true });
  });

  it("loads every script the scaffold's pages load, and only those", () => {
    expect([...MOCKUP_SCRIPTS, DIRECTION_STYLE].sort()).toEqual(
      Object.keys(FIXTURE).sort(),
    );
  });

  it("gives the frame's own hash, the scenes, the check and the script's SHA-256", () => {
    const mockup = loadMockup(folder);
    expect(mockup.dataHash).toBe("00000002");
    expect(mockup.scenes.map((scene) => scene.name)).toEqual([
      "calm",
      "breaks",
    ]);
    expect(mockup.checkProblems).toEqual([]);
    const sha = (text: string) =>
      createHash("sha256").update(text).digest("hex");
    expect(mockup.scriptSha256).toBe(sha(FIXTURE["e/direction.js"] ?? ""));
    expect(mockup.styleSha256).toBe(sha(FIXTURE["e/direction.css"] ?? ""));
  });

  it("draws a scene through the frame, with window the scripts' global", () => {
    const mockup = loadMockup(folder);
    const [calm] = mockup.scenes;
    const drawn = calm === undefined ? null : mockup.drawScene(calm);
    expect(drawn?.error).toBeNull();
    expect(drawn?.page?.getAttribute("data-name")).toBe("calm");
    expect(drawn?.page?.getAttribute("data-is-global")).toBe("true");
  });

  it("reports a scene that throws by the frame's error", () => {
    const mockup = loadMockup(folder);
    const breaks = mockup.scenes[1];
    const drawn = breaks === undefined ? null : mockup.drawScene(breaks);
    expect(drawn).toEqual({ page: null, error: "the fixture breaks here" });
  });

  it("draws a changed model for one frame only", () => {
    const mockup = loadMockup(folder);
    const [calm] = mockup.scenes;
    if (calm === undefined) {
      throw new Error("the fixture has no first scene");
    }
    const model = mockup.modelOf(calm);
    model["name"] = "changed";
    expect(mockup.drawModel(calm, model).page?.getAttribute("data-name")).toBe(
      "changed",
    );
    expect(mockup.drawScene(calm).page?.getAttribute("data-name")).toBe("calm");
  });

  it("sets and removes the direction's options", () => {
    const mockup = loadMockup(folder);
    const [calm] = mockup.scenes;
    if (calm === undefined) {
      throw new Error("the fixture has no first scene");
    }
    mockup.setOptions({ wide: true });
    expect(mockup.drawScene(calm).page?.style["width"]).toBe("20px");
    mockup.setOptions(null);
    expect(mockup.drawScene(calm).page?.style["width"]).toBe("10px");
  });

  it("refuses a folder without one of the scripts", () => {
    rmSync(join(folder, "shared/frame.js"));
    expect(() => loadMockup(folder)).toThrow(ToolError);
    expect(() => loadMockup(folder)).toThrow("frame.js cannot be read");
  });

  it("refuses a folder without the direction's stylesheet", () => {
    rmSync(join(folder, DIRECTION_STYLE));
    expect(() => loadMockup(folder)).toThrow("direction.css cannot be read");
  });

  it("refuses a frame that gives no ScaffoldFrame", () => {
    writeFileSync(join(folder, "shared/frame.js"), "window.DIRECTIONS = {};");
    expect(() => loadMockup(folder)).toThrow("window.ScaffoldFrame");
  });
});

describe("the generated file's header and check", () => {
  const facts = {
    dataHash: "e6ecb668",
    sceneCount: 35,
    scriptSha256: "a".repeat(64),
    styleSha256: "c".repeat(64),
  };
  const file = (f: typeof facts, body: string): string =>
    ["/**", ...headerLines(f), " */", body, ""].join("\n");

  it("reads back the facts it writes", () => {
    expect(readHeaderFacts(file(facts, "x"))).toEqual(facts);
    expect(readHeaderFacts("/** nothing */")).toBeNull();
  });

  it("finds no difference in the same text", () => {
    expect(differences(file(facts, "x"), file(facts, "x"))).toEqual([]);
  });

  it("names another data hash", () => {
    expect(
      differences(
        file(facts, "x"),
        file({ ...facts, dataHash: "0badc0de" }, "y"),
      ),
    ).toEqual([
      "the data hash is 0badc0de, and the committed file was made from e6ecb668",
    ]);
  });

  it("names another scene count and another script", () => {
    expect(
      differences(
        file(facts, "x"),
        file({ ...facts, sceneCount: 36, scriptSha256: "b".repeat(64) }, "x"),
      ),
    ).toEqual([
      "the folder has 36 scenes, and the committed file was made from 35",
      "direction.js is not the script the committed file was made from",
    ]);
  });

  it("names another stylesheet, though nothing drawn differs", () => {
    expect(
      differences(
        file(facts, "x"),
        file({ ...facts, styleSha256: "d".repeat(64) }, "x"),
      ),
    ).toEqual([
      "direction.css is not the stylesheet the committed file was made from",
    ]);
  });

  it("names a table that differs under the same header, and a missing file", () => {
    expect(differences(file(facts, "x"), file(facts, "y"))).toEqual([
      "the header matches, but what the script draws now is not the committed table",
    ]);
    expect(differences(null, file(facts, "x"))).toEqual([
      "there is no committed file",
    ]);
  });
});

/** The figures drawn at `width`. */
function figuresAt(width: number): readonly FigureVector[] {
  const table = FIGURE_TABLES.find((t) => t.width === width);
  if (table === undefined) {
    throw new Error(`no figures were drawn ${String(width)} wide`);
  }
  return table.figures;
}

/** The figure drawn for `number` at the conversation's size, 23 wide. */
function figure(number: number): FigureVector {
  const found = figuresAt(23).find((f) => f.number === number);
  if (found === undefined) {
    throw new Error(`no figure ${String(number)}`);
  }
  return found;
}

/** At the conversation's size a square is 7 wide and the next starts 8 further on. */
const SQUARE = 7;
const PITCH = 8;

/**
 * The squares' places, (row, column), from their drawn edges. A figure on a
 * bar has its tops and heights squeezed by one factor, which its squares'
 * drawn height gives.
 */
function places(f: FigureVector): readonly (readonly [number, number])[] {
  return f.squares.map(
    ([left, top, , height]) =>
      [Math.round(top / ((PITCH * height) / SQUARE)), left / PITCH] as const,
  );
}

function mask(f: FigureVector): number {
  return places(f).reduce(
    (m, [row, column]) => m | (1 << (row * 3 + column)),
    0,
  );
}

function colouredCount(f: FigureVector): number {
  return f.squares.filter((s) => s[4]).length;
}

describe("the committed table, against the plan's hand-worked numbers", () => {
  it("holds every figure 0 to 929 at the conversation's size, and the same handful at every other", () => {
    expect(FIGURE_TABLES.map((t) => t.width)).toEqual([23, 20, 17, 14, 64]);
    expect(figuresAt(23).map((f) => f.number)).toEqual(
      Array.from({ length: 930 }, (_, n) => n),
    );
    const handful = [0, 1, 2, 6, 154, 155, 156, 309, 310, 403, 660, 793, 929];
    for (const width of [20, 17, 14, 64]) {
      expect(figuresAt(width).map((f) => f.number)).toEqual(handful);
      for (const f of figuresAt(width)) {
        expect(f.side).toBe(width);
      }
    }
  });

  it("deals the 155 masks in the plan's order, by the sizes it gives", () => {
    const masks = Array.from({ length: 155 }, (_, n) => mask(figure(n)));
    expect(masks.slice(0, 22)).toEqual([
      56, 57, 182, 63, 176, 58, 376, 500, 27, 484, 423, 30, 94, 318, 316, 125,
      122, 126, 124, 187, 186, 189,
    ]);
    expect(masks.slice(-5)).toEqual([472, 200, 480, 496, 416]);
    expect(
      Array.from({ length: 22 }, (_, n) => figure(n).squares.length),
    ).toEqual([
      3, 4, 5, 6, 3, 4, 5, 6, 4, 5, 6, 4, 5, 6, 5, 6, 5, 6, 5, 6, 5, 6,
    ]);
    expect(new Set(masks).size).toBe(155);
  });

  it("draws numbers 0, 1 and 6 as the plan works them", () => {
    expect(places(figure(0))).toEqual([
      [1, 0],
      [1, 1],
      [1, 2],
    ]);
    expect(colouredCount(figure(0))).toBe(1);
    expect(figure(0).squares.at(-1)?.[4]).toBe(true);
    expect(figure(0).colour).toBe(0);
    expect(figure(0).bar).toBeNull();

    expect(places(figure(1))).toEqual([
      [0, 0],
      [1, 0],
      [1, 1],
      [1, 2],
    ]);
    expect(figure(1).squares.map((s) => s[4])).toEqual([
      false,
      false,
      true,
      true,
    ]);
    expect(figure(1).colour).toBe(1);

    expect(places(figure(6))).toEqual([
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 0],
      [2, 2],
    ]);
    expect(figure(6).squares.map((s) => s[4])).toEqual([
      false,
      false,
      false,
      true,
      true,
    ]);
    expect(figure(6).colour).toBe(0);
  });

  it("draws 155 as 0 on a bar in colour 2, and 310 as 0 with no bar in colour 1", () => {
    expect(places(figure(155))).toEqual(places(figure(0)));
    expect(figure(155).bar).not.toBeNull();
    expect(figure(155).colour).toBe(2);
    expect(figure(310).squares).toEqual(figure(0).squares);
    expect(figure(310).bar).toBeNull();
    expect(figure(310).colour).toBe(1);
  });

  it("draws the stand-in cue's three numbers as the figures the plan names", () => {
    expect(figure(660).squares).toEqual(figure(40).squares);
    expect(figure(660).bar).toBeNull();
    expect(figure(660).colour).toBe(0);
    expect(mask(figure(793))).toBe(mask(figure(18)));
    expect(figure(793).bar).not.toBeNull();
    expect(figure(793).colour).toBe(1);
    expect(figure(403).squares).toEqual(figure(93).squares);
    expect(figure(403).bar).toBeNull();
    expect(figure(403).colour).toBe(1);
  });

  it("draws the silences the plan works out, by ticks and height", () => {
    const silence = (seconds: number) =>
      SILENCE_VECTORS.find((s) => s.gapMs === seconds * 1000);
    expect(silence(89)).toMatchObject({ ticks: 0, height: null });
    const expected: readonly (readonly [number, number, number])[] = [
      [90, 1, 17],
      [9 * 60, 3, 27],
      [30 * 60, 5, 37],
      [3600, 6, 42],
      [8 * 3600, 9, 57],
      [46_080, 10, 62],
      [50_000, 10, 62],
      [86_399, 10, 62],
    ];
    for (const [seconds, ticks, height] of expected) {
      expect(silence(seconds)).toMatchObject({ ticks, height });
      expect(silence(seconds)?.tickRects).toHaveLength(ticks);
    }
  });

  it("draws the gauges the plan works out, by pieces, squares and cap", () => {
    const gauge = (minutes: number) =>
      GAUGE_VECTORS.find((g) => g.ageMs === minutes * 60_000);
    const units = (minutes: number) =>
      gauge(minutes)?.pieces.map((p) => p.unit);
    expect(units(9)).toEqual([]);
    expect(gauge(9)?.squares).toEqual([]);
    expect(gauge(9)?.cap[2]).toBe(12);
    expect(units(38)).toEqual(["ten"]);
    expect(gauge(38)?.squares).toHaveLength(2);
    expect(gauge(38)?.cap[2]).toBe(12);
    expect(units(8 * 60 + 30)).toEqual(["quarter", "hour", "ten"]);
    expect(gauge(8 * 60 + 30)?.squares).toEqual([]);
    expect(gauge(8 * 60 + 30)?.cap[2]).toBe(22);
    expect(units(3 * 1440 + 4 * 60)).toEqual(["day", "quarter", "hour", "ten"]);
    expect(gauge(3 * 1440 + 4 * 60)?.squares).toHaveLength(2);
    expect(gauge(3 * 1440 + 4 * 60)?.cap[2]).toBe(24);
  });

  it("draws the bar's heights under the inset the plan works out", () => {
    const height = (textScale: number) =>
      BAR_VECTORS.find((b) => b.textScale === textScale && !b.reach)?.height;
    expect([1, 1.3, 1.6, 2].map(height)).toEqual([68, 85, 127, 154]);
  });
});
