/**
 * Tests of the stand-in document, of loading a mockup folder, of the readers
 * of the drawn parts, and of the generated file's header and check. The
 * folder and the drawn parts are made up here, since the gate reads nothing
 * outside the repository. The table itself is tested beside it, in
 * `apps/mobile/src/lib/lineageVectors.test.ts`.
 */

import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ToolError } from "./git.ts";
import {
  differences,
  headerLines,
  kindOf,
  loadMockup,
  makeDocument,
  DIRECTION_STYLE,
  MOCKUP_SCRIPTS,
  pixels,
  readBar,
  readFigure,
  readGauge,
  readHeaderFacts,
  readSilence,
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

  it("refuses a folder without any one of the scripts it runs or the stylesheet", () => {
    const needed = [...MOCKUP_SCRIPTS, DIRECTION_STYLE];
    expect(needed.sort()).toEqual(Object.keys(FIXTURE).sort());
    for (const path of needed) {
      rmSync(join(folder, path));
      expect(() => loadMockup(folder)).toThrow(
        `${basename(path)} cannot be read`,
      );
      writeFileSync(join(folder, path), FIXTURE[path] ?? "");
    }
    expect(() => loadMockup(folder)).not.toThrow();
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

  it("refuses a missing script as a ToolError", () => {
    rmSync(join(folder, "shared/frame.js"));
    expect(() => loadMockup(folder)).toThrow(ToolError);
  });

  it("refuses a frame that gives no ScaffoldFrame", () => {
    writeFileSync(join(folder, "shared/frame.js"), "window.DIRECTIONS = {};");
    expect(() => loadMockup(folder)).toThrow("window.ScaffoldFrame");
  });
});

/** A made-up drawn element: its classes, its styles in pixels, its attributes and its children. */
function part(
  className: string,
  styles: Readonly<Record<string, number>> = {},
  attributes: Readonly<Record<string, string>> = {},
  children: readonly StandInElement[] = [],
): StandInElement {
  const element = new StandInElement("div");
  element.className = className;
  for (const [key, value] of Object.entries(styles)) {
    element.style[key] = `${String(value)}px`;
  }
  for (const [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value);
  }
  for (const child of children) {
    element.appendChild(child);
  }
  return element;
}

const box = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  width,
  height,
});

/** A figure of three squares, the last coloured, in the script's shape. */
function madeFigure(extra: readonly StandInElement[] = []): StandInElement {
  const cell = (left: number, isColoured: boolean) =>
    part(isColoured ? "e-cell e-cell-c e-c0" : "e-cell", {
      ...box(left, 8, 7, 7),
      borderWidth: 1,
    });
  return part(
    "e-mark",
    { width: 23, height: 23 },
    { "data-colour": "0", "data-cue": "0" },
    [cell(0, false), cell(8, false), cell(16, true), ...extra],
  );
}

/** A gauge at 38 minutes, in the script's shape: line, cap, one piece, two squares. */
function madeGauge(
  options: {
    readonly unit?: string;
    readonly first?: readonly StandInElement[];
    readonly extra?: readonly StandInElement[];
    readonly stamps?: readonly StandInElement[];
  } = {},
): StandInElement {
  const line = part("e-vline e-vline-room", {
    left: 19,
    top: 4,
    width: 2,
    bottom: 0,
  });
  const cap = part("e-hbar e-hbar-room", box(14, 4, 12, 3));
  const piece = part(
    "e-hbar e-hbar-room e-unit-ten",
    box(16, 9, 8, 2),
    {},
    options.stamps ?? [],
  );
  const square = (left: number) =>
    part("e-hbar e-hbar-room", box(left, 14, 3, 3));
  return part(
    "e-strata",
    { height: 68 },
    { "data-unit": options.unit ?? "ten", "data-count": "3" },
    [
      ...(options.first ?? [line, cap]),
      piece,
      square(13),
      square(23),
      ...(options.extra ?? []),
    ],
  );
}

/** A silence's row in the script's shape, saying `said` ticks and drawing `drawn`. */
function madeSilence(
  said: number,
  drawn: number,
  extra: readonly StandInElement[] = [],
): StandInElement {
  const ticks = Array.from({ length: drawn }, (_, i) =>
    part("e-hbar e-hbar-tick", box(24, 7 + i * 5, 8, 2)),
  );
  return part(
    "e-silence",
    { height: 12 + said * 5 },
    { "data-silence-ticks": String(said) },
    [
      part("e-gutter-cover"),
      part("e-vline e-vline-dashed", {
        left: 19,
        top: 0,
        height: 12 + said * 5,
        width: 0,
        borderLeftWidth: 2,
      }),
      ...ticks,
      ...extra,
    ],
  );
}

/** What the script adds to a silence before a join: a second cover, the old room's dashed line and the older room's beside it. */
function beforeJoinParts(): readonly StandInElement[] {
  return [
    part("e-gutter-cover e-cover-join"),
    part("e-vline e-vline-old-dashed", {
      left: 19,
      top: 0,
      bottom: 0,
      width: 0,
      borderLeftWidth: 2,
    }),
    part("e-vline e-vline-room", { left: 31, top: 0, bottom: 0, width: 2 }),
  ];
}

/** A page whose top bar is in the script's shape at text scale 1, with `extra` rows in the bar. */
function madeBar(
  options: {
    readonly extra?: readonly StandInElement[];
    readonly words?: readonly StandInElement[];
    readonly few?: readonly StandInElement[];
  } = {},
): StandInElement {
  const nameKey = part("e-ctl e-name-ctl", {}, {}, [
    madeFigure(),
    part("e-name-words", {}, {}, options.words ?? [part("e-you-are")]),
  ]);
  const membersKey = part("e-ctl e-members-ctl", {}, {}, [
    part("e-few", {}, {}, options.few ?? [madeFigure(), madeFigure()]),
    part("e-counts"),
  ]);
  const inner = part("e-bar-inner", { height: 68 }, {}, [
    madeGauge(),
    part("e-roomline", { height: 20 }),
    ...(options.extra ?? []),
    part("e-bar-row", { top: 20, height: 48 }, {}, [nameKey, membersKey]),
  ]);
  return part("e-page e-root", {}, {}, [part("e-bar", {}, {}, [inner])]);
}

describe("the readers of the drawn parts", () => {
  it("read a figure, a gauge, a silence and a bar in the script's shapes", () => {
    expect(readFigure(madeFigure(), 0)).toMatchObject({
      number: 0,
      side: 23,
      colour: 0,
      bar: null,
    });
    expect(readGauge(madeGauge())).toMatchObject({
      unit: "ten",
      count: 3,
      barHeight: 68,
      cap: [14, 4, 12, 3],
      pieces: [{ unit: "ten", rect: [16, 9, 8, 2], stamps: [] }],
      squares: [
        [13, 14, 3, 3],
        [23, 14, 3, 3],
      ],
    });
    expect(readSilence(madeSilence(1, 1))).toMatchObject({
      ticks: 1,
      height: 17,
      tickRects: [[24, 7, 8, 2]],
    });
    expect(readSilence(null)).toEqual({
      ticks: 0,
      height: null,
      line: null,
      tickRects: [],
    });
    expect(readBar(madeBar())).toEqual({
      height: 68,
      nameRowHeight: 20,
      ageRowHeight: null,
      hasReachRow: false,
      keysTop: 20,
      keysHeight: 48,
      membersKeyFigures: 2,
      isNameAlone: false,
    });
    expect(
      readBar(
        madeBar({
          extra: [
            part("e-agerow", { top: 20, height: 16 }),
            part("e-facts e-reach"),
          ],
          words: [part("e-own-name e-name-alone"), part("e-asking")],
          few: [],
        }),
      ),
    ).toMatchObject({
      ageRowHeight: 16,
      hasReachRow: true,
      membersKeyFigures: 0,
      isNameAlone: true,
    });
  });

  it("refuse a figure holding anything but squares and one bar", () => {
    expect(() => readFigure(madeFigure([part("e-ring")]), 0)).toThrow("e-ring");
    const bar = () =>
      part("e-cell e-cell-bar", { ...box(0, 19, 23, 4), borderWidth: 1 });
    expect(() => readFigure(madeFigure([bar(), bar()]), 0)).toThrow("bar");
  });

  it("refuse a gauge whose first two are not its line and cap", () => {
    const cap = part("e-hbar e-hbar-room", box(14, 4, 12, 3));
    expect(() => readGauge(madeGauge({ first: [cap] }))).toThrow("e-vline");
  });

  it("refuse a gauge holding a part it does not know, or a piece holding one", () => {
    expect(() => readGauge(madeGauge({ extra: [part("e-glow")] }))).toThrow(
      "e-glow",
    );
    expect(() =>
      readGauge(madeGauge({ stamps: [part("e-rivet", box(0, 0, 1, 1))] })),
    ).toThrow("e-rivet");
  });

  it("refuse a gauge whose unit is not its first piece's", () => {
    expect(() => readGauge(madeGauge({ unit: "hour" }))).toThrow("hour");
  });

  it("refuse a silence whose ticks drawn are not the ticks it says", () => {
    expect(() => readSilence(madeSilence(2, 1))).toThrow("2");
  });

  it("read a silence before a join, with the old line and the room's beside its own, by its own line", () => {
    const row = madeSilence(2, 2, beforeJoinParts());
    row.classList.add("e-before-join");
    expect(readSilence(row)).toMatchObject({
      ticks: 2,
      line: { left: 19, top: 0, height: 22, borderLeftWidth: 2 },
    });
  });

  it("refuse the parts of a join on a silence not marked before one, and a silence before a join missing one", () => {
    expect(() => readSilence(madeSilence(1, 1, beforeJoinParts()))).toThrow(
      "3 lines",
    );
    const short = madeSilence(1, 1, beforeJoinParts().slice(0, 2));
    short.classList.add("e-before-join");
    expect(() => readSilence(short)).toThrow("before a join");
  });

  it("names the kind of a part that is none of those given", () => {
    expect(() =>
      kindOf(part("e-other"), ["e-cell", "e-mark"], "a test"),
    ).toThrow('a test holds an element of class "e-other"');
    expect(kindOf(part("e-mark e-cell"), ["e-cell", "e-mark"], "a test")).toBe(
      "e-cell",
    );
  });

  it("refuse a silence holding a part it does not know", () => {
    expect(() =>
      readSilence(madeSilence(1, 1, [part("e-tick-label")])),
    ).toThrow("e-tick-label");
  });

  it("refuse a bar holding a row it does not know, as a renamed age or reach row would be", () => {
    expect(() => readBar(madeBar({ extra: [part("e-age-row")] }))).toThrow(
      "e-age-row",
    );
    expect(() =>
      readBar(madeBar({ extra: [part("e-facts e-reach-row")] })),
    ).toThrow("e-reach-row");
  });

  it("refuse a name key whose words are not the sentence, the name alone or the asking line", () => {
    expect(() =>
      readBar(madeBar({ words: [part("e-own-name e-name-only")] })),
    ).toThrow("e-name-only");
  });

  it("refuse a members key whose figures hold anything but figures", () => {
    expect(() => readBar(madeBar({ few: [part("e-dot")] }))).toThrow("e-dot");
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
