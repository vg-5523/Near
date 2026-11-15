/**
 * Running the Lineage mockup's own scripts in Node, under the smallest stand-in
 * for a browser they need, so that a tool can read what they draw.
 *
 * The mockup is a folder of classic browser scripts (its `README.md` says
 * which): the scenes, the model that turns a scene into what a direction is
 * handed, the frame that draws a scene under its guard, and direction e's
 * `direction.js`. They are run unchanged, in the order `one.html` loads them,
 * in a context of their own whose `window` is that context's global. The
 * stand-in document holds only what those scripts call; anything else they
 * reach for is missing, so a new call in the mockup fails loudly here instead
 * of drawing something else.
 *
 * Nothing here knows a drawing rule. A drawn element is read for its classes,
 * its style values and its attributes, as the script set them. A reader names
 * every kind of part it accepts and fails on any other, so a part the mockup
 * renames or adds stops the table being written instead of being read as
 * absent.
 *
 * Owns: the stand-in document, loading the folder, the strict readers of the
 * drawn figure, gauge, silence and bar, and the header facts a generated file
 * is checked by.
 * Delegates: the data hash and the guarded drawing of a scene, to the frame's
 * own `window.ScaffoldFrame`.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createContext, runInContext, type Context } from "node:vm";
import { ToolError } from "./git.ts";

/**
 * The width the stand-in canvas gives each character of a measured text.
 *
 * The script measures text only to grow the composer for a draft, which no
 * vector holds; any width keeps it from throwing.
 */
const MEASURED_CHARACTER_WIDTH = 8;

/** The scripts of the folder, in the order `one.html` loads them, then the direction. */
export const MOCKUP_SCRIPTS: readonly string[] = [
  "shared/words.js",
  "shared/scenes.js",
  "shared/check-scenes.js",
  "shared/model.js",
  "shared/frame.js",
  "e/direction.js",
];

/** The direction's script, whose SHA-256 a generated file records. */
const DIRECTION_SCRIPT = "e/direction.js";

/**
 * The direction's stylesheet, whose SHA-256 a generated file records.
 *
 * Nothing here reads it: the frame's data hash covers the scenes and the
 * model, not the look, so the stylesheet's own hash is what tells a later run
 * that the look changed.
 */
export const DIRECTION_STYLE = "e/direction.css";

/** The direction's key, as the frame's `drawFrame` takes it. */
const DIRECTION_KEY = "e";

/** The appearance every frame is drawn in: geometry does not depend on it, only the stylesheet's colours. */
export const APPEARANCE = "light";

/** A node of the stand-in document: what `instanceof Node` is asked of. */
export class StandInNode {
  /** The element this node was appended to, or null when it is not in one. */
  parentNode: StandInElement | null = null;
}

/** A text node, from `createTextNode` or from setting `textContent`. */
export class StandInText extends StandInNode {
  readonly data: string;

  constructor(data: string) {
    super();
    this.data = data;
  }
}

/** The two calls the script makes on an element's class list. */
export interface StandInClassList {
  readonly add: (...names: string[]) => void;
  readonly contains: (name: string) => boolean;
}

/** The one call the script makes on a canvas's 2D context, and the font it sets. */
export interface StandInContext2d {
  font: string;
  readonly measureText: (text: string) => { readonly width: number };
}

/**
 * An element of the stand-in document.
 *
 * `style` is a plain record of what the script set, as it set it ("8px").
 * A selector is one class (`.e-gutter`) or one attribute (`[data-press]`); any
 * other selector throws, since the stand-in cannot answer it.
 */
export class StandInElement extends StandInNode {
  readonly tagName: string;
  className = "";
  readonly style: Record<string, string> = {};
  readonly childNodes: StandInNode[] = [];
  readonly classList: StandInClassList;
  private readonly attributes = new Map<string, string>();

  constructor(tagName: string) {
    super();
    this.tagName = tagName.toUpperCase();
    this.classList = {
      add: (...names) => {
        for (const name of names) {
          if (!this.classes().includes(name)) {
            this.className = this.className
              ? `${this.className} ${name}`
              : name;
          }
        }
      },
      contains: (name) => this.classes().includes(name),
    };
  }

  /** The element's classes, from its `className`. */
  classes(): readonly string[] {
    return this.className.split(/\s+/u).filter((name) => name.length > 0);
  }

  /** The child elements, in order, leaving out text. */
  get children(): readonly StandInElement[] {
    return this.childNodes.filter(
      (node): node is StandInElement => node instanceof StandInElement,
    );
  }

  /** The last child node, or null when there is none. */
  get lastChild(): StandInNode | null {
    return this.childNodes.at(-1) ?? null;
  }

  /** The text of every text node inside, in order. */
  get textContent(): string {
    return this.childNodes
      .map((node) =>
        node instanceof StandInText
          ? node.data
          : node instanceof StandInElement
            ? node.textContent
            : "",
      )
      .join("");
  }

  set textContent(text: unknown) {
    for (const node of this.childNodes) {
      node.parentNode = null;
    }
    this.childNodes.length = 0;
    const value = String(text);
    if (value.length > 0) {
      this.appendChild(new StandInText(value));
    }
  }

  /** Appends `child`, taking it from wherever it was. */
  appendChild<T extends StandInNode>(child: T): T {
    if (child.parentNode !== null) {
      const siblings = child.parentNode.childNodes;
      siblings.splice(siblings.indexOf(child), 1);
    }
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }

  setAttribute(name: string, value: unknown): void {
    this.attributes.set(name, String(value));
  }

  /** The attribute's value, or null when it is not set. */
  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }

  removeAttribute(name: string): void {
    this.attributes.delete(name);
  }

  /** A copy of this element, with copies of its children when `deep`. */
  cloneNode(deep: boolean): StandInElement {
    const copy = new StandInElement(this.tagName);
    copy.className = this.className;
    Object.assign(copy.style, this.style);
    for (const [name, value] of this.attributes) {
      copy.attributes.set(name, value);
    }
    if (deep) {
      for (const node of this.childNodes) {
        copy.appendChild(
          node instanceof StandInElement
            ? node.cloneNode(true)
            : new StandInText(node instanceof StandInText ? node.data : ""),
        );
      }
    }
    return copy;
  }

  /** The first element inside, in document order, that `selector` matches, or null. */
  querySelector(selector: string): StandInElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  /** Every element inside, in document order, that `selector` matches. */
  querySelectorAll(selector: string): readonly StandInElement[] {
    const matches = selectorTest(selector);
    const found: StandInElement[] = [];
    const visit = (element: StandInElement): void => {
      for (const child of element.children) {
        if (matches(child)) {
          found.push(child);
        }
        visit(child);
      }
    };
    visit(this);
    return found;
  }

  /**
   * A canvas's 2D context, whose `measureText` gives every character
   * `MEASURED_CHARACTER_WIDTH`.
   *
   * @throws Error when the element is not a canvas or the kind is not "2d".
   */
  getContext(kind: string): StandInContext2d {
    if (this.tagName !== "CANVAS" || kind !== "2d") {
      throw new Error(
        `the stand-in has no ${kind} context on a ${this.tagName}`,
      );
    }
    return {
      font: "",
      measureText: (text) => ({
        width: text.length * MEASURED_CHARACTER_WIDTH,
      }),
    };
  }
}

/** The test for one selector the stand-in can answer: `.class` or `[attribute]`. */
function selectorTest(selector: string): (element: StandInElement) => boolean {
  const classMatch = /^\.([\w-]+)$/u.exec(selector);
  if (classMatch?.[1] !== undefined) {
    const name = classMatch[1];
    return (element) => element.classList.contains(name);
  }
  const attributeMatch = /^\[([\w-]+)\]$/u.exec(selector);
  if (attributeMatch?.[1] !== undefined) {
    const name = attributeMatch[1];
    return (element) => element.getAttribute(name) !== null;
  }
  throw new Error(`the stand-in cannot answer the selector ${selector}`);
}

/** The stand-in document: the two calls the scripts make on it. */
export interface StandInDocument {
  readonly createElement: (tagName: string) => StandInElement;
  readonly createTextNode: (text: unknown) => StandInText;
}

/** A new stand-in document. */
export function makeDocument(): StandInDocument {
  return {
    createElement: (tagName) => new StandInElement(tagName),
    createTextNode: (text) => new StandInText(String(text)),
  };
}

/**
 * The number a style value holds in pixels, as the script wrote it ("8px",
 * "6.26px", "0px"), or null when the style is not set.
 *
 * @throws ToolError when the value is set but is not a number of pixels.
 */
export function pixels(element: StandInElement, key: string): number | null {
  const value = element.style[key];
  if (value === undefined) {
    return null;
  }
  const match = /^(-?\d+(?:\.\d+)?(?:e-?\d+)?)px$/u.exec(value);
  if (match?.[1] === undefined) {
    throw new ToolError(
      `the style ${key} is "${value}", not a number of pixels`,
    );
  }
  return Number(match[1]);
}

/** What a reader read from one drawn part, field by field, as the table holds it. */
export type DrawnValues = Readonly<Record<string, unknown>>;

/** A rectangle as the script set it, from its parent's top left: left, top, width, height. */
export type Rect = readonly [number, number, number, number];

/**
 * `value`, when the page has it.
 *
 * @throws ToolError naming `what` when it is null or missing.
 */
export function need<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) {
    throw new ToolError(`the drawn page has no ${what}`);
  }
  return value;
}

/**
 * The number of pixels the script set in `element`'s style at `key`.
 *
 * @throws ToolError when it is not set, or is not a number of pixels.
 */
export function px(element: StandInElement, key: string): number {
  return need(pixels(element, key), `${key} on ${element.className}`);
}

/**
 * The rectangle the script set in `element`'s style: left, top, width, height.
 *
 * @throws ToolError when one of them is not set, or is not a number of pixels.
 */
export function rectOf(element: StandInElement): Rect {
  return [
    px(element, "left"),
    px(element, "top"),
    px(element, "width"),
    px(element, "height"),
  ];
}

/**
 * Which of `kinds` names `element`: the first of them among its classes.
 *
 * @throws ToolError when it has none of them, naming `where` and the
 * element's classes, so that a part the mockup renamed or added is never read
 * as absent.
 */
export function kindOf<K extends string>(
  element: StandInElement,
  kinds: readonly K[],
  where: string,
): K {
  const kind = kinds.find((k) => element.classList.contains(k));
  if (kind === undefined) {
    throw new ToolError(
      `${where} holds an element of class "${element.className}", which is none of ${kinds.join(", ")}`,
    );
  }
  return kind;
}

/**
 * What the script set on one drawn figure (`.e-mark`) for `number`.
 *
 * @throws ToolError when the figure holds anything but squares and, last,
 * one bar, or its squares' borders differ.
 */
export function readFigure(mark: StandInElement, number: number): DrawnValues {
  const where = `figure ${String(number)}`;
  const cells = mark.children.map((cell) => {
    kindOf(cell, ["e-cell"], where);
    return { cell, isBar: cell.classList.contains("e-cell-bar") };
  });
  const bars = cells.filter((c) => c.isBar);
  if (bars.length > 1 || (bars.length === 1 && cells.at(-1)?.isBar !== true)) {
    throw new ToolError(
      `${where} has ${String(bars.length)} bars, or a bar before a square`,
    );
  }
  const squares = cells.filter((c) => !c.isBar).map((c) => c.cell);
  const bar = bars[0]?.cell ?? null;
  const borders = new Set(squares.map((c) => px(c, "borderWidth")));
  if (borders.size !== 1) {
    throw new ToolError(
      `${where}'s squares have borders of ${String(borders.size)} widths, not one`,
    );
  }
  return {
    number,
    side: px(mark, "width"),
    colour: Number(need(mark.getAttribute("data-colour"), "data-colour")),
    squareBorderWidth: [...borders][0],
    squares: squares.map((c) => [
      ...rectOf(c),
      c.classList.contains("e-cell-c"),
    ]),
    bar: bar === null ? null : rectOf(bar),
    barBorderWidth: bar === null ? null : px(bar, "borderWidth"),
  };
}

const UNIT_CLASS = "e-unit-";

/** The unit a gauge piece's class names, or null when it is not a piece. */
function unitOf(element: StandInElement): string | null {
  const name = element.classes().find((n) => n.startsWith(UNIT_CLASS));
  return name === undefined ? null : name.slice(UNIT_CLASS.length);
}

/**
 * What the script set on the age gauge (`.e-strata`).
 *
 * @throws ToolError when its first two parts are not the line and the cap,
 * when a later part is neither a piece nor a count square, when a piece comes
 * after a square or holds anything but stamps, or when the unit it names is
 * not its first piece's.
 */
export function readGauge(strata: StandInElement): DrawnValues {
  const [line, cap, ...rest] = strata.children;
  const where = "the gauge";
  kindOf(need(line, "gauge's line"), ["e-vline"], `${where}'s first part`);
  const capEl = need(cap, "gauge's cap");
  kindOf(capEl, ["e-hbar"], `${where}'s second part`);
  if (unitOf(capEl) !== null) {
    throw new ToolError(`${where}'s second part is a piece, not the cap`);
  }
  const pieces: StandInElement[] = [];
  const squares: StandInElement[] = [];
  for (const part of rest) {
    kindOf(part, ["e-hbar"], where);
    if (unitOf(part) === null) {
      squares.push(part);
    } else if (squares.length > 0) {
      throw new ToolError(`${where} draws a piece after a count square`);
    } else {
      pieces.push(part);
    }
  }
  for (const square of squares) {
    if (square.children.length > 0) {
      throw new ToolError(`${where}'s count square holds something`);
    }
  }
  const unit = strata.getAttribute("data-unit");
  const count = strata.getAttribute("data-count");
  const firstUnit = pieces[0] === undefined ? null : unitOf(pieces[0]);
  if (unit !== firstUnit || (unit === null) !== (count === null)) {
    throw new ToolError(
      `${where} names the unit ${String(unit)} and the count ${String(count)}, and its first piece is ${String(firstUnit)}`,
    );
  }
  const lineEl = need(line, "gauge's line");
  return {
    unit,
    count: count === null ? null : Number(count),
    barHeight: px(strata, "height"),
    line: {
      left: px(lineEl, "left"),
      top: px(lineEl, "top"),
      width: px(lineEl, "width"),
      bottom: px(lineEl, "bottom"),
    },
    cap: rectOf(capEl),
    pieces: pieces.map((piece) => ({
      unit: unitOf(piece),
      rect: rectOf(piece),
      stamps: piece.children.map((stamp) => {
        kindOf(stamp, ["e-stamp"], `${where}'s ${String(unitOf(piece))} piece`);
        return rectOf(stamp);
      }),
    })),
    squares: squares.map(rectOf),
  };
}

/**
 * The parts the script adds to a silence before a join, after its own: a
 * second cover, the room's own line dashed in grey, and the older room's line
 * beside it.
 */
const BEFORE_JOIN_PARTS = [
  "e-cover-join",
  "e-vline-old-dashed",
  "e-vline-room",
] as const;

/**
 * The silence's own line: its one line, or, in a silence before a join, the
 * first of three, the other two being `BEFORE_JOIN_PARTS`'s lines after it.
 *
 * @throws ToolError when the lines are not those of either form.
 */
function silenceLine(
  row: StandInElement,
  lines: readonly StandInElement[],
  where: string,
): StandInElement {
  const [line, ...rest] = lines;
  if (!row.classList.contains("e-before-join")) {
    if (line === undefined || rest.length > 0) {
      throw new ToolError(
        `${where} draws ${String(lines.length)} lines, not one`,
      );
    }
    return line;
  }
  const added = row.children.slice(-BEFORE_JOIN_PARTS.length);
  const isJoinForm =
    line !== undefined &&
    rest.length === 2 &&
    added.length === BEFORE_JOIN_PARTS.length &&
    added.every((part, i) =>
      part.classList.contains(BEFORE_JOIN_PARTS[i] ?? ""),
    );
  if (!isJoinForm) {
    throw new ToolError(
      `${where} before a join does not end in ${BEFORE_JOIN_PARTS.join(", ")} after its own line`,
    );
  }
  return line;
}

/**
 * What the script set on one silence's row (`.e-silence`); null when no row
 * was drawn. A silence before a join is read by its own line.
 *
 * @throws ToolError when the row holds anything but its cover, one line and
 * its ticks (and, before a join, the parts the script adds there), or the
 * ticks drawn are not the number it says.
 */
export function readSilence(row: StandInElement | null): DrawnValues {
  if (row === null) {
    return { ticks: 0, height: null, line: null, tickRects: [] };
  }
  const where = "a silence";
  const parts = row.children.map((part) => ({
    part,
    kind: kindOf(part, ["e-gutter-cover", "e-vline", "e-hbar-tick"], where),
  }));
  const lines = parts.filter((p) => p.kind === "e-vline").map((p) => p.part);
  const tickParts = parts
    .filter((p) => p.kind === "e-hbar-tick")
    .map((p) => p.part);
  const ticks = Number(
    need(row.getAttribute("data-silence-ticks"), "data-silence-ticks"),
  );
  const line = silenceLine(row, lines, where);
  if (tickParts.length !== ticks) {
    throw new ToolError(
      `${where} says ${String(ticks)} ticks and draws ${String(tickParts.length)}`,
    );
  }
  return {
    ticks,
    height: px(row, "height"),
    line: {
      left: px(line, "left"),
      top: px(line, "top"),
      height: px(line, "height"),
      borderLeftWidth: px(line, "borderLeftWidth"),
    },
    tickRects: tickParts.map(rectOf),
  };
}

const BAR_ROWS = [
  "e-strata",
  "e-roomline",
  "e-agerow",
  "e-reach",
  "e-bar-row",
] as const;

/**
 * What the script set on the top bar of a drawn page.
 *
 * Every part the flags are read from is named: a row of the bar, a key in
 * its row of keys, a part of a key and what the name key's words hold. A part
 * of none of those kinds fails, so a renamed row is never read as absent.
 *
 * @throws ToolError when the bar holds a part it does not know.
 */
export function readBar(page: StandInElement): DrawnValues {
  const inner = need(page.querySelector(".e-bar-inner"), "bar");
  const rows = new Map<string, StandInElement>();
  for (const row of inner.children) {
    const kind = kindOf(row, BAR_ROWS, "the bar");
    if (rows.has(kind)) {
      throw new ToolError(`the bar draws two rows of class ${kind}`);
    }
    rows.set(kind, row);
  }
  const keys = need(rows.get("e-bar-row"), "bar's keys");
  const keyParts = new Map<string, StandInElement>();
  for (const key of keys.children) {
    for (const part of key.children) {
      keyParts.set(
        kindOf(
          part,
          ["e-mark", "e-name-words", "e-few", "e-counts"],
          "a key of the bar",
        ),
        part,
      );
    }
    kindOf(key, ["e-name-ctl", "e-members-ctl"], "the bar's keys");
  }
  const words = need(keyParts.get("e-name-words"), "name key's words");
  const wordKinds = words.children.map((w) =>
    kindOf(
      w,
      ["e-name-alone", "e-you-are", "e-asking"],
      "the name key's words",
    ),
  );
  const few = need(keyParts.get("e-few"), "members key's figures");
  for (const figure of few.children) {
    kindOf(figure, ["e-mark"], "the members key's figures");
  }
  const ageRow = rows.get("e-agerow") ?? null;
  return {
    height: px(inner, "height"),
    nameRowHeight: px(need(rows.get("e-roomline"), "name row"), "height"),
    ageRowHeight: ageRow === null ? null : px(ageRow, "height"),
    hasReachRow: rows.has("e-reach"),
    keysTop: px(keys, "top"),
    keysHeight: px(keys, "height"),
    membersKeyFigures: few.children.length,
    isNameAlone: wordKinds.includes("e-name-alone"),
  };
}

/** A scene as the frame's `drawFrame` reads it, and the scene's name. */
export interface MockupScene {
  readonly name: string;
  readonly nowMs: number;
  readonly isKeyboardOpen: boolean;
}

/** What drawing one frame gave: the direction's page, or the error the frame caught. */
export type DrawnFrame =
  | { readonly page: StandInElement; readonly error: null }
  | { readonly page: null; readonly error: string };

/** The mockup's folder, loaded and ready to draw. */
export interface Mockup {
  /** The folder it was loaded from. */
  readonly folder: string;
  /** The SHA-256 of `e/direction.js`'s bytes, in hex. */
  readonly scriptSha256: string;
  /** The SHA-256 of `e/direction.css`'s bytes, in hex. */
  readonly styleSha256: string;
  /** The frame's own data hash of the scenes and their models. */
  readonly dataHash: string;
  /** Every scene, in order. */
  readonly scenes: readonly MockupScene[];
  /** What the scenes' own check refuses, one sentence each. */
  readonly checkProblems: readonly string[];
  /** The model of `scene`, as a plain copy that may be changed. */
  readonly modelOf: (scene: MockupScene) => Record<string, unknown>;
  /** Draws `scene` as the frame does, under its guard. */
  readonly drawScene: (scene: MockupScene) => DrawnFrame;
  /**
   * Draws `model` as the frame would draw `scene`, under its guard: the model
   * stands in for the scene's own for this one frame.
   */
  readonly drawModel: (scene: MockupScene, model: unknown) => DrawnFrame;
  /** Sets the direction's `options`, which its bar and pile read; null removes them. */
  readonly setOptions: (options: Record<string, unknown> | null) => void;
}

/** The parts of the frame's `window.ScaffoldFrame` this module calls. */
interface ScaffoldFrame {
  readonly dataHash: (scenes: unknown) => string;
  readonly drawFrame: (
    scene: unknown,
    key: string,
    direction: unknown,
    appearance: string,
  ) => { readonly node: unknown; readonly error: string | null };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Freezes `value` and everything inside it, as the model's own `deepFreeze` does. */
function deepFreeze<T>(value: T): T {
  if (isRecord(value) && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const inner of Object.values(value)) {
      deepFreeze(inner);
    }
  }
  return value;
}

function readScaffold(global: Record<string, unknown>): ScaffoldFrame {
  const frame = global["ScaffoldFrame"];
  if (
    !isRecord(frame) ||
    typeof frame["dataHash"] !== "function" ||
    typeof frame["drawFrame"] !== "function"
  ) {
    throw new ToolError(
      "shared/frame.js did not give window.ScaffoldFrame with dataHash and drawFrame",
    );
  }
  // Checked just above: both are functions the frame exports.
  return frame as unknown as ScaffoldFrame;
}

function readScenes(global: Record<string, unknown>): readonly MockupScene[] {
  const scenes = global["SCENES"];
  if (!Array.isArray(scenes)) {
    throw new ToolError(
      "shared/scenes.js did not give window.SCENES as a list",
    );
  }
  return scenes.map((scene: unknown, index) => {
    if (
      !isRecord(scene) ||
      typeof scene["name"] !== "string" ||
      typeof scene["nowMs"] !== "number" ||
      typeof scene["isKeyboardOpen"] !== "boolean"
    ) {
      throw new ToolError(
        `scene ${String(index + 1)} has no name, nowMs or isKeyboardOpen`,
      );
    }
    // Checked just above: the three fields the frame reads are there.
    return scene as unknown as MockupScene;
  });
}

function readCheckProblems(global: Record<string, unknown>): readonly string[] {
  const check = global["checkScenes"];
  if (typeof check !== "function") {
    throw new ToolError(
      "shared/check-scenes.js did not give window.checkScenes",
    );
  }
  // Checked just above: the check is a function of the scenes.
  const problems: unknown = (check as (scenes: unknown) => unknown)(
    global["SCENES"],
  );
  if (!Array.isArray(problems)) {
    throw new ToolError("window.checkScenes did not answer a list");
  }
  return problems.map((problem: unknown) => String(problem));
}

function readDirection(
  global: Record<string, unknown>,
): Record<string, unknown> {
  const directions = global["DIRECTIONS"];
  const direction = isRecord(directions)
    ? directions[DIRECTION_KEY]
    : undefined;
  if (!isRecord(direction) || typeof direction["render"] !== "function") {
    throw new ToolError(
      `${DIRECTION_SCRIPT} did not register window.DIRECTIONS.${DIRECTION_KEY} with a render function`,
    );
  }
  return direction;
}

/** Reads the frame's answer: the direction's page inside it, or the error it caught. */
function readFrame(drawn: {
  readonly node: unknown;
  readonly error: string | null;
}): DrawnFrame {
  if (drawn.error !== null) {
    return { page: null, error: drawn.error };
  }
  const page =
    drawn.node instanceof StandInElement
      ? drawn.node.querySelector(".e-root")
      : null;
  if (page === null) {
    return { page: null, error: "the frame holds no element of class e-root" };
  }
  return { page, error: null };
}

/**
 * The bytes of `path` in the folder.
 *
 * @throws ToolError when it cannot be read.
 */
function readBytes(folder: string, path: string): Buffer {
  try {
    return readFileSync(join(folder, path));
  } catch (error) {
    throw new ToolError(`${join(folder, path)} cannot be read`, {
      cause: error,
    });
  }
}

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

/**
 * Loads the mockup's folder: runs its scripts unchanged in a context of their
 * own, under the stand-in document.
 *
 * @throws ToolError when a script is missing or does not give what the next
 * one needs.
 */
export function loadMockup(folder: string): Mockup {
  const sources = MOCKUP_SCRIPTS.map((path) => ({
    path,
    text: readBytes(folder, path).toString("utf8"),
  }));
  const scriptSha256 = sha256(readBytes(folder, DIRECTION_SCRIPT));
  const styleSha256 = sha256(readBytes(folder, DIRECTION_STYLE));
  const context: Context = createContext({
    document: makeDocument(),
    Node: StandInNode,
    performance: {},
  });
  runInContext("globalThis.window = globalThis;", context);
  for (const { path, text } of sources) {
    try {
      runInContext(text, context, { filename: join(folder, path) });
    } catch (error) {
      throw new ToolError(`${path} threw while loading`, { cause: error });
    }
  }
  // The context's global, as the scripts see it.
  const global = context as Record<string, unknown>;
  const frame = readScaffold(global);
  const scenes = readScenes(global);
  const checkProblems = readCheckProblems(global);
  const direction = readDirection(global);
  const givenModel = global["pageModel"];
  if (typeof givenModel !== "function") {
    throw new ToolError("shared/model.js did not give window.pageModel");
  }
  // Checked just above: the model is a function of a scene.
  const pageModel = givenModel as (scene: MockupScene) => unknown;
  return {
    folder,
    scriptSha256,
    styleSha256,
    dataHash: frame.dataHash(global["SCENES"]),
    scenes,
    checkProblems,
    modelOf: (scene) => {
      const model: unknown = JSON.parse(JSON.stringify(pageModel(scene)));
      if (!isRecord(model)) {
        throw new ToolError(`the model of ${scene.name} is not an object`);
      }
      return model;
    },
    drawScene: (scene) =>
      readFrame(frame.drawFrame(scene, DIRECTION_KEY, direction, APPEARANCE)),
    drawModel: (scene, model) => {
      const frozen = deepFreeze(model);
      global["pageModel"] = () => frozen;
      try {
        return readFrame(
          frame.drawFrame(scene, DIRECTION_KEY, direction, APPEARANCE),
        );
      } finally {
        global["pageModel"] = pageModel;
      }
    },
    setOptions: (options) => {
      if (options === null) {
        delete direction["options"];
      } else {
        direction["options"] = options;
      }
    },
  };
}

/** What a generated file's header says it was made from. */
export interface HeaderFacts {
  readonly dataHash: string;
  readonly sceneCount: number;
  readonly scriptSha256: string;
  readonly styleSha256: string;
}

const HEADER_PATTERNS = {
  dataHash: /^ \* Data hash: ([0-9a-f]{8})\.$/mu,
  sceneCount: /^ \* Scenes: (\d+)\.$/mu,
  scriptSha256: /^ \* direction\.js SHA-256: ([0-9a-f]{64})\.$/mu,
  styleSha256: /^ \* direction\.css SHA-256: ([0-9a-f]{64})\.$/mu,
} as const;

/** The header lines that state `facts`, each a line of a block comment. */
export function headerLines(facts: HeaderFacts): readonly string[] {
  return [
    ` * Data hash: ${facts.dataHash}.`,
    ` * Scenes: ${String(facts.sceneCount)}.`,
    ` * direction.js SHA-256: ${facts.scriptSha256}.`,
    ` * direction.css SHA-256: ${facts.styleSha256}.`,
  ];
}

/** The facts the header of `text` states, or null when one of them is missing. */
export function readHeaderFacts(text: string): HeaderFacts | null {
  const dataHash = HEADER_PATTERNS.dataHash.exec(text)?.[1];
  const sceneCount = HEADER_PATTERNS.sceneCount.exec(text)?.[1];
  const scriptSha256 = HEADER_PATTERNS.scriptSha256.exec(text)?.[1];
  const styleSha256 = HEADER_PATTERNS.styleSha256.exec(text)?.[1];
  if (
    dataHash === undefined ||
    sceneCount === undefined ||
    scriptSha256 === undefined ||
    styleSha256 === undefined
  ) {
    return null;
  }
  return {
    dataHash,
    sceneCount: Number(sceneCount),
    scriptSha256,
    styleSha256,
  };
}

/**
 * Why the committed file is not what the folder gives now, one sentence each;
 * empty when the two are the same text.
 *
 * `committed` is null when there is no committed file.
 */
export function differences(
  committed: string | null,
  fresh: string,
): readonly string[] {
  if (committed === null) {
    return ["there is no committed file"];
  }
  if (committed === fresh) {
    return [];
  }
  const was = readHeaderFacts(committed);
  const now = readHeaderFacts(fresh);
  if (was === null || now === null) {
    return ["the committed file's header does not say what it was made from"];
  }
  const found: string[] = [];
  if (was.dataHash !== now.dataHash) {
    found.push(
      `the data hash is ${now.dataHash}, and the committed file was made from ${was.dataHash}`,
    );
  }
  if (was.sceneCount !== now.sceneCount) {
    found.push(
      `the folder has ${String(now.sceneCount)} scenes, and the committed file was made from ${String(was.sceneCount)}`,
    );
  }
  if (was.scriptSha256 !== now.scriptSha256) {
    found.push(
      "direction.js is not the script the committed file was made from",
    );
  }
  if (was.styleSha256 !== now.styleSha256) {
    found.push(
      "direction.css is not the stylesheet the committed file was made from",
    );
  }
  if (found.length === 0) {
    found.push(
      "the header matches, but what the script draws now is not the committed table",
    );
  }
  return found;
}
