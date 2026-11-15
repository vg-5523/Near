/**
 * Writes the table of what the Lineage mockup draws for the room page's
 * drawing rules, `apps/mobile/src/lib/lineageVectors.ts`, by running the
 * mockup's own script: `node scripts/lineage-vectors.ts <mockup folder>`.
 * With `--check` before the folder it writes nothing, and fails when the
 * committed file is not what the folder gives now.
 *
 * Each table starts from the model of one scene, changes the inputs its rule
 * reads (a cue number; the room's age; two message times, with the room's
 * start and age set so that no silence follows the second; the bar's
 * options), has the frame draw the whole page, and reads back what the script
 * set on the drawn elements, through the readers under `lib/`. Nothing
 * here computes a figure, a gauge or a tick: a value in the table is a style
 * the script wrote.
 *
 * The file's header records the frame's data hash, which covers the scenes
 * and the model, and the SHA-256 of the direction's script and stylesheet,
 * which it does not: `--check` fails when any of them is not what the folder
 * holds now, even when every table still matches.
 *
 * It refuses, and writes nothing, when a scene throws while drawing, when the
 * scenes' own check refuses one, or when a changed model throws.
 *
 * The pile's table is of the growing pile, the script's default way: each
 * conversation's lines are copies of messages the scenes draw, with the
 * dropped count and the line in view set, and both piles are read through
 * the reader in `lib/mockupPile.ts`.
 *
 * Extend: a new table is a list of inputs, a function that draws the whole
 * page for one and reads it with a strict reader under `lib/`, and a
 * section in `vectorsModule`. The script keeps state between draws (the bar's
 * height, which the gauge reads, and its options), so a table draws the
 * whole page and sets the options back with `setOptions(null)` when it ends.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { format, resolveConfig } from "prettier";
import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { ToolError } from "./lib/git.ts";
import {
  APPEARANCE,
  differences,
  headerLines,
  loadMockup,
  need,
  readBar,
  readFigure,
  readGauge,
  readSilence,
  type Mockup,
  type MockupScene,
  type StandInElement,
} from "./lib/mockup.ts";
import { BRICK_LOOK_NAMES, readPiles, requirePiles } from "./lib/mockupPile.ts";

/** The module the table is written to, relative to the worktree. */
const OUTPUT = "apps/mobile/src/lib/lineageVectors.ts";

/** The scene every table starts from: a room of twelve, not dense, nothing open. */
const BASE_SCENE = "busy-twelve";

/** How many forms a figure's look has: every number from 0 below this is drawn at the conversation's size. */
const FIGURE_NUMBERS = 930;

/** The numbers drawn at every size, beside all of them at the conversation's. */
const FIGURE_HANDFUL: readonly number[] = [
  0, 1, 2, 6, 154, 155, 156, 309, 310, 403, 660, 793, 929,
];

const MINUTE_MS = 60_000;
const SECOND_MS = 1000;

/** The units of age whose edges the gauge's ages straddle, in minutes. */
const AGE_UNIT_MINUTES: readonly number[] = [10, 60, 360, 1440, 10080];

/** Ages given whole beside the units' edges, in minutes. */
const AGE_EXTRA_MINUTES: readonly number[] = [
  1,
  9,
  38,
  8 * 60 + 30,
  3 * 1440 + 4 * 60,
  52 * 10080,
  365 * 1440,
];

/** The gap from which the script draws a silence, and doubles its ticks, in seconds. */
const SILENCE_STEP_S = 90;

/** Gaps given beside each doubling's edges, in seconds: the ones worked out by hand, and the longest a day holds. */
const SILENCE_EXTRA_S: readonly number[] = [
  0,
  1,
  9 * 60,
  30 * 60,
  3600,
  8 * 3600,
  50_000,
  86_399,
];

/** The text scales the bar's table is drawn at. */
const BAR_TEXT_SCALES: readonly number[] = [
  1, 1.1, 1.15, 1.2, 1.3, 1.4, 1.5, 1.6, 2,
];

/**
 * The lines of a pile's conversation, one letter each, repeated from the
 * oldest: a digit is another member's message with that cue, `o` the reader's
 * own delivered message, and `s` the reader's own line the server accepted
 * and has not yet delivered. Seven long, so that no shift of a line's number
 * short of seven gives every place the same look.
 */
const PILE_PATTERN = "01o2s10";

/** The reader's own lines that a conversation of the pile's table ends in, by letter. */
const PILE_UNSENT: Readonly<Record<string, string>> = {
  p: "pending",
  s: "sent",
  r: "refused",
  n: "notDelivered",
};

/** Where a template of each of the reader's unsent lines is taken from: the scene that draws one. */
const PILE_UNSENT_SCENES: Readonly<Record<string, string>> = {
  pending: "busy-twelve",
  sent: "people-changed",
  refused: "busy-twelve-failed",
  notDelivered: "busy-twelve-failed",
};

/** The endings the pile's conversations take in turn: none, or the reader's unsent lines last. */
const PILE_ENDINGS: readonly string[] = ["", "p", "", "s", "r", "", "n", "rp"];

/** The lengths at which a course fills (10, 30, 70 and so on past the nine bricks), up to 600. */
const PILE_COURSE_EDGES: readonly number[] = [19, 39, 79, 159, 319];

/** The messages the dropped conversations count before the lines kept. */
const PILE_DROPPED = 212;

/** How many lines the log keeps at most, and so the most a conversation with dropped lines keeps. */
const PILE_KEPT_MOST = 300;

/** The longest conversation the pile's table draws. */
const PILE_LONGEST = 600;

/** One conversation of the pile's table: its lines, as letters, and the dropped count before them. */
interface PileConversation {
  readonly lines: string;
  readonly droppedBefore: number;
  /** Where the view's last line stands, by index into the lines; null for the newest. */
  readonly views: readonly (number | null)[];
}

/** Where a figure of one size is read from: what sets its number, and the element that holds it. */
interface FigurePlace {
  readonly size: number;
  readonly drawnAt: string;
  readonly change: (model: Model, number: number) => void;
  readonly holder: string;
}

type Model = Record<string, unknown>;

function record(value: unknown, what: string): Model {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new ToolError(`${what} is not an object in the model`);
  }
  // Checked just above.
  return value as Model;
}

function list(value: unknown, what: string): Model[] {
  if (!Array.isArray(value)) {
    throw new ToolError(`${what} is not a list in the model`);
  }
  return value.map((item, index) => record(item, `${what}[${String(index)}]`));
}

/** The first message of the base scene that another member sent, with its key changed. */
function messageFrom(model: Model, key: string): Model {
  const message = list(model["messages"], "messages").find(
    (m) => m["isOwn"] === false && m["kind"] === "delivered",
  );
  return { ...need(message, "message from another member"), key };
}

const FIGURE_PLACES: readonly FigurePlace[] = [
  {
    size: 23,
    drawnAt: "the head of a message, in a room of 30 or fewer",
    change: (model, number) => {
      model["messages"] = [{ ...messageFrom(model, "v-1"), senderCue: number }];
    },
    holder: ".e-markcol",
  },
  {
    size: 20,
    drawnAt: "a message in a room of more than 30 (the dense form)",
    change: (model, number) => {
      model["messages"] = [{ ...messageFrom(model, "v-1"), senderCue: number }];
      record(model["room"], "room")["memberCount"] = 31;
    },
    holder: ".e-markcol",
  },
  {
    size: 16,
    drawnAt: "the reader's own, in the name key",
    change: (model, number) => {
      record(model["room"], "room")["readerCue"] = number;
    },
    holder: ".e-name-ctl",
  },
  {
    size: 13,
    drawnAt: "the first of the members key's figures",
    change: (model, number) => {
      const members = list(record(model["room"], "room")["members"], "members");
      const first = need(
        members.find((m) => m["isReader"] === false && m["isAway"] === false),
        "member who is not the reader and not away",
      );
      first["cue"] = number;
    },
    holder: ".e-members-ctl",
  },
  {
    size: 64,
    drawnAt: "the reader's own, in the name sheet",
    change: (model, number) => {
      record(model["room"], "room")["readerCue"] = number;
      model["ui"] = { ...record(model["ui"], "ui"), open: "name" };
    },
    holder: ".e-name-big",
  },
];

/** Draws `model` as the base scene, and fails on an error. */
function draw(
  mockup: Mockup,
  scene: MockupScene,
  model: Model,
  what: string,
): StandInElement {
  const drawn = mockup.drawModel(scene, model);
  if (drawn.page === null) {
    throw new ToolError(`${what} threw while drawing: ${drawn.error}`);
  }
  return drawn.page;
}

/** Every figure, drawn at each size it is drawn at, keyed by its drawn width. */
function figureTables(mockup: Mockup, scene: MockupScene): unknown {
  return FIGURE_PLACES.map((place) => {
    const numbers =
      place.size === 23
        ? Array.from({ length: FIGURE_NUMBERS }, (_, n) => n)
        : FIGURE_HANDFUL;
    const figures = numbers.map((number) => {
      const model = mockup.modelOf(scene);
      place.change(model, number);
      const page = draw(mockup, scene, model, `figure ${String(number)}`);
      const holder = need(page.querySelector(place.holder), place.holder);
      const mark = need(
        holder.querySelector(".e-mark"),
        `figure in ${place.holder}`,
      );
      if (mark.getAttribute("data-cue") !== String(number)) {
        throw new ToolError(
          `${place.holder} drew another number than ${String(number)}`,
        );
      }
      return readFigure(mark, number);
    });
    const widths = new Set(figures.map((f) => record(f, "figure")["side"]));
    if (widths.size !== 1) {
      throw new ToolError(
        `figures of size ${String(place.size)} were drawn at more than one width`,
      );
    }
    return {
      width: [...widths][0],
      size: place.size,
      drawnAt: place.drawnAt,
      figures,
    };
  });
}

function gaugeAges(): readonly number[] {
  const ages = new Set<number>([0, MINUTE_MS - 1]);
  for (const minutes of AGE_EXTRA_MINUTES) {
    ages.add(minutes * MINUTE_MS);
  }
  for (const unit of AGE_UNIT_MINUTES) {
    for (let count = 1; count <= 8; count += 1) {
      ages.add(count * unit * MINUTE_MS - 1);
      ages.add(count * unit * MINUTE_MS);
    }
  }
  return [...ages].sort((a, b) => a - b);
}

/** The gauge at ages either side of every unit's edges, from nothing to a year. */
function gaugeTable(mockup: Mockup, scene: MockupScene): unknown {
  return gaugeAges().map((ageMs) => {
    const model = mockup.modelOf(scene);
    record(model["room"], "room")["ageMs"] = ageMs;
    const page = draw(mockup, scene, model, `the gauge at ${String(ageMs)} ms`);
    return {
      ageMs,
      ...readGauge(need(page.querySelector(".e-strata"), "gauge")),
    };
  });
}

function silenceGaps(): readonly number[] {
  const gaps = new Set<number>(SILENCE_EXTRA_S);
  for (let step = SILENCE_STEP_S; step < 86_400; step *= 2) {
    gaps.add(step - 1);
    gaps.add(step);
    gaps.add(step + 1);
  }
  return [...gaps].sort((a, b) => a - b);
}

/** A time of day as the model writes one, "HH:MM:SS", from seconds since midnight. */
function timeOfDay(seconds: number): string {
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

/** The silence between two messages, for gaps either side of every doubling within a day. */
function silenceTable(mockup: Mockup, scene: MockupScene): unknown {
  return silenceGaps().map((gapS) => {
    const model = mockup.modelOf(scene);
    const first = messageFrom(model, "v-1");
    model["messages"] = [
      { ...first, time: timeOfDay(0) },
      { ...first, key: "v-2", time: timeOfDay(gapS) },
    ];
    // The present is the second message's time, so no silence follows it.
    const room = record(model["room"], "room");
    room["beganAt"] = timeOfDay(0);
    room["ageMs"] = gapS * SECOND_MS;
    const page = draw(mockup, scene, model, `a gap of ${String(gapS)} s`);
    const rows = page.querySelectorAll(".e-silence");
    if (rows.length > 1) {
      throw new ToolError(
        `a gap of ${String(gapS)} s drew more than one silence`,
      );
    }
    return {
      gapMs: gapS * SECOND_MS,
      from: timeOfDay(0),
      to: timeOfDay(gapS),
      ...readSilence(rows[0] ?? null),
    };
  });
}

/** The bar at each text scale, with and without the reach row. */
function barTable(mockup: Mockup, scene: MockupScene): unknown {
  const rows: unknown[] = [];
  try {
    for (const reach of [false, true]) {
      for (const textScale of BAR_TEXT_SCALES) {
        mockup.setOptions({ textScale, reach });
        const page = draw(
          mockup,
          scene,
          mockup.modelOf(scene),
          `the bar at ${String(textScale)}`,
        );
        rows.push({ textScale, reach, ...readBar(page) });
      }
    }
  } finally {
    mockup.setOptions(null);
  }
  return rows;
}

/** `kept` letters of the pattern, the last of them replaced by `ending`. */
function pileLines(kept: number, ending: string): string {
  const lines = Array.from(
    { length: kept },
    (_, index) => PILE_PATTERN[index % PILE_PATTERN.length],
  ).join("");
  const tail = ending.slice(-kept);
  return lines.slice(0, kept - tail.length) + tail;
}

/** Indices that leave a foot of each of `lengths` below the view, in a conversation of `kept`. */
function footViews(kept: number, lengths: readonly number[]): number[] {
  return lengths.filter((f) => f < kept).map((f) => kept - 1 - f);
}

/**
 * The pile's conversations: every length to 20 and either side of each
 * course's edge to 600, with nothing dropped; lengths about the edges with
 * 212 dropped; each seen from the newest, from its oldest kept line, from its
 * middle and, at 600, with a foot of every length to 20 and either side of
 * each course's edge. They end in turn in nothing or in the reader's unsent
 * lines.
 */
function pileConversations(): readonly PileConversation[] {
  const edges = PILE_COURSE_EDGES.flatMap((n) => [n - 1, n, n + 1]);
  const short = Array.from({ length: 20 }, (_, i) => i + 1);
  const plain = [
    ...new Set([...short, ...edges, 25, 99, 100, 512, PILE_LONGEST]),
  ].sort((a, b) => a - b);
  const dropped = [1, 2, 5, 8, 9, 10, 106, 107, 108, PILE_KEPT_MOST];
  const sizes = [
    ...plain.map((kept) => ({ kept, droppedBefore: 0 })),
    ...dropped.map((kept) => ({ kept, droppedBefore: PILE_DROPPED })),
  ];
  return sizes.map(({ kept, droppedBefore }, index) => {
    const views = new Set<number | null>([null, 0, Math.floor(kept / 2)]);
    for (const view of footViews(
      kept,
      kept === PILE_LONGEST ? [...short, ...edges] : [1],
    )) {
      views.add(view);
    }
    return {
      lines: pileLines(kept, PILE_ENDINGS[index % PILE_ENDINGS.length] ?? ""),
      droppedBefore,
      views: [...views],
    };
  });
}

/** The messages of a pile's conversation, each a copy of a message the scenes draw, with its key changed. */
function pileMessages(
  mockup: Mockup,
  scene: MockupScene,
  lines: string,
): Model[] {
  const model = mockup.modelOf(scene);
  const messages = list(model["messages"], "messages");
  const own = need(
    messages.find((m) => m["isOwn"] === true && m["kind"] === "delivered"),
    "message of the reader's, delivered",
  );
  const unsent = new Map(
    Object.entries(PILE_UNSENT_SCENES).map(([kind, name]) => {
      const from = need(
        mockup.scenes.find((s) => s.name === name),
        `scene ${name}`,
      );
      const template = need(
        list(mockup.modelOf(from)["messages"], "messages").find(
          (m) => m["kind"] === kind,
        ),
        `${kind} line in ${name}`,
      );
      return [kind, template];
    }),
  );
  return Array.from(lines, (letter, index) => {
    const key = `p-${String(index + 1)}`;
    if (letter === "o") {
      return { ...own, key };
    }
    const kind = PILE_UNSENT[letter];
    if (kind !== undefined) {
      return { ...need(unsent.get(kind), `${kind} line`), key };
    }
    return { ...messageFrom(model, key), senderCue: Number(letter) };
  });
}

/** The two piles of every conversation of the pile's table, from each place of its view. */
function pileTable(mockup: Mockup, scene: MockupScene): unknown {
  return pileConversations().map((conversation) => {
    const messages = pileMessages(mockup, scene, conversation.lines);
    const views = conversation.views.map((lastIndexInView) => {
      const model = mockup.modelOf(scene);
      model["messages"] = messages;
      model["messagesDroppedBefore"] = conversation.droppedBefore;
      const key =
        lastIndexInView === null
          ? null
          : need(messages[lastIndexInView], "line in view")["key"];
      model["ui"] = {
        ...record(model["ui"], "ui"),
        readingOlder:
          key === null
            ? null
            : {
                newBelow: messages.length - 1 - (lastIndexInView ?? 0),
                lastSeenKey: key,
                firstKeyInView: key,
                lastKeyInView: key,
              },
      };
      const page = draw(
        mockup,
        scene,
        model,
        `the pile of ${String(messages.length)} lines`,
      );
      return {
        lastIndexInView,
        ...requirePiles(readPiles(page), messages.length, lastIndexInView),
      };
    });
    return {
      lines: conversation.lines,
      droppedBefore: conversation.droppedBefore,
      views,
    };
  });
}

/** A value as TypeScript source: objects with bare keys, arrays, numbers, strings, booleans and null. */
function literal(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(literal).join(", ")}]`;
  }
  if (typeof value === "object" && value !== null) {
    const fields = Object.entries(value).map(([k, v]) => `${k}: ${literal(v)}`);
    return `{ ${fields.join(", ")} }`;
  }
  if (typeof value === "number" && !Number.isFinite(value)) {
    throw new ToolError(
      `the table holds ${String(value)}, which has no source form`,
    );
  }
  return JSON.stringify(value);
}

/** The tables the module holds, as the script drew them. */
interface Tables {
  readonly figures: unknown;
  readonly gauge: unknown;
  readonly silences: unknown;
  readonly bar: unknown;
  readonly piles: unknown;
}

const TYPES = `
/** A rectangle as the script set it in an element's style, from its parent's top left: left, top, width, height. */
export type DrawnRect = readonly [left: number, top: number, width: number, height: number];

/** One square of a figure: its rectangle, and whether it wears the figure's colour. */
export type FigureSquare = readonly [left: number, top: number, width: number, height: number, isColoured: boolean];

/**
 * One figure as the script drew it for one cue number.
 *
 * A figure on a bar holds unrounded doubles, such as 5.913043478260869. The
 * script first sets each square's top and height whole, then squeezes them as
 * \`top * (side - shrink - 1) / side\` and \`cell * (side - shrink - 1) / side\`,
 * with \`shrink = Math.round(cell / 2) + 1\`: multiplied first, divided last,
 * left to right. A function that keeps that order gets the same doubles, so
 * the table can be compared exactly; another order can differ in the last bit.
 */
export interface FigureVector {
  readonly number: number;
  /** The width the script set on the figure's box. */
  readonly side: number;
  /** Which of the three colours it wears (the drawn \`data-colour\`). */
  readonly colour: number;
  readonly squareBorderWidth: number;
  /** In the order the script drew them. */
  readonly squares: readonly FigureSquare[];
  /** The bar under the figure, or null when it stands on none. */
  readonly bar: DrawnRect | null;
  readonly barBorderWidth: number | null;
}

/** Every figure drawn at one size. */
export interface FigureTable {
  /** The figure's drawn width, which the table is keyed by. */
  readonly width: number;
  /** The size the script was asked for. */
  readonly size: number;
  /** Where on the page this size was read from. */
  readonly drawnAt: string;
  readonly figures: readonly FigureVector[];
}

/** One piece of the age gauge, under the cap. */
export interface GaugePiece {
  /** The unit of age it stands for: "week", "day", "quarter" (six hours), "hour" or "ten" (ten minutes). */
  readonly unit: string;
  readonly rect: DrawnRect;
  /** The marks drawn inside the piece, from its top left. */
  readonly stamps: readonly DrawnRect[];
}

/** The age gauge as the script drew it for one age of the room. */
export interface GaugeVector {
  readonly ageMs: number;
  /** The largest unit reached, or null below ten minutes. */
  readonly unit: string | null;
  /** How many of that unit have passed, or null below ten minutes. */
  readonly count: number | null;
  /**
   * The top bar's height under the inset, which the gauge's box is given: the
   * bar sets it before the gauge is drawn, so it is the bar's, and no
   * function of the age.
   */
  readonly barHeight: number;
  /** The room's line, running from \`top\` to the box's foot. */
  readonly line: { readonly left: number; readonly top: number; readonly width: number; readonly bottom: number };
  /** The birth cap. */
  readonly cap: DrawnRect;
  /** The largest unit's piece first. */
  readonly pieces: readonly GaugePiece[];
  /** The small squares that count the largest unit, in the order drawn. */
  readonly squares: readonly DrawnRect[];
}

/** A silence as the script drew it between two messages. */
export interface SilenceVector {
  /** The second message's time less the first's. */
  readonly gapMs: number;
  /** The two messages' times as the script was handed them. */
  readonly from: string;
  readonly to: string;
  /** 0 when no silence is drawn. */
  readonly ticks: number;
  /** The silence's row height, or null when none is drawn. */
  readonly height: number | null;
  /** The dashed line down the row, drawn as a left border; null when none is drawn. */
  readonly line: { readonly left: number; readonly top: number; readonly height: number; readonly borderLeftWidth: number } | null;
  /** The ticks, from the row's top left. */
  readonly tickRects: readonly DrawnRect[];
}

/** The top bar as the script drew it at one text scale. */
export interface BarVector {
  readonly textScale: number;
  /** Whether the script was asked for the reach row. */
  readonly reach: boolean;
  /** The bar's height under the top inset. */
  readonly height: number;
  readonly nameRowHeight: number;
  /** The age's own row, or null when the age shares the name's row. */
  readonly ageRowHeight: number | null;
  readonly hasReachRow: boolean;
  readonly keysTop: number;
  readonly keysHeight: number;
  /** How many figures the members key draws. */
  readonly membersKeyFigures: number;
  /** Whether the name key shows the name alone, without its sentence. */
  readonly isNameAlone: boolean;
}

/**
 * A brick's look: "dropped" (an empty outline), "own" (the reader's), or
 * "c0", "c1", "c2" (another member's colour, their cue mod 3).
 */
export type PileBrickLook = ${BRICK_LOOK_NAMES.map((look) => JSON.stringify(look)).join(" | ")};

/** One brick of a pile: its rectangle and its look. */
export type PileBrickVector = readonly [left: number, top: number, width: number, height: number, look: PileBrickLook];

/** One pile as the script drew it. */
export interface PileVector {
  /** What the pile says it counts. */
  readonly messages: number;
  /** The pile's box's height. */
  readonly height: number;
  /** The courses in the order drawn, from the top. */
  readonly courses: readonly DrawnRect[];
  /** The bricks in the order drawn. */
  readonly bricks: readonly PileBrickVector[];
}

/** The two piles of a conversation, with the view at one place. */
export interface PileView {
  /** The index into the lines of the last line in view; null when the view is at the newest. */
  readonly lastIndexInView: number | null;
  readonly head: PileVector | null;
  readonly foot: PileVector | null;
}

/** A conversation of the pile's table, seen from several places of its view. */
export interface PileConversationVector {
  /**
   * The lines, oldest first, one letter each: a digit is another member's
   * delivered message with that cue; "o" the reader's own delivered message;
   * "p", "s", "r", "n" the reader's own line pending, sent, refused and not
   * delivered.
   */
  readonly lines: string;
  /** How many messages the conversation dropped before its first line. */
  readonly droppedBefore: number;
  readonly views: readonly PileView[];
}
`;

/** The source of the module, before it is formatted. */
function vectorsModule(mockup: Mockup, tables: Tables): string {
  return [
    "/**",
    " * What the Lineage mockup's own script draws for the room page's drawing",
    " * rules: the figures, the age gauge, the silences, the top bar's rows and",
    " * the piles, as tables the app's pure functions are tested against without",
    " * a browser.",
    " *",
    " * Tests only: never import this from the app's own code. It is large, and",
    " * a value imported from a component or a module the app loads would ship",
    " * it to every phone.",
    " *",
    " * Generated by `scripts/lineage-vectors.ts` from the mockup's folder. Do not",
    " * edit it by hand: run that script on the folder again. Run with `--check`,",
    " * it says whether this file is still what the folder gives.",
    " *",
    " * Made from:",
    ...headerLines({
      dataHash: mockup.dataHash,
      sceneCount: mockup.scenes.length,
      scriptSha256: mockup.scriptSha256,
      styleSha256: mockup.styleSha256,
    }),
    ` * Base scene: ${BASE_SCENE}, appearance ${APPEARANCE}. Each table changes the input its rule`,
    " * reads; the silences also set the room's start and age, so that no",
    " * silence follows the second message.",
    " * Options: none (the script's defaults) for the figures, the gauge and the",
    " * silences; the bar's table sets `textScale` and `reach` on each row.",
    " * The piles' table changes the messages, the dropped count and the line",
    " * in view, and draws the growing pile, the script's default.",
    " *",
    " * Not here: a gap between two times across midnight: the script takes",
    " * the difference of two times of day, so it has no form for one.",
    " */",
    TYPES,
    "/** Every figure 0 to 929 at the conversation's size, and a handful at each other size; one table per drawn width. */",
    `export const FIGURE_TABLES: readonly FigureTable[] = ${literal(tables.figures)};`,
    "",
    "/** The gauge at ages either side of every unit's edges, from nothing to a year. */",
    `export const GAUGE_VECTORS: readonly GaugeVector[] = ${literal(tables.gauge)};`,
    "",
    "/** The silence between two messages, for gaps either side of every doubling of 90 seconds within a day. */",
    `export const SILENCE_VECTORS: readonly SilenceVector[] = ${literal(tables.silences)};`,
    "",
    "/** The top bar at each text scale, without and with the reach row. */",
    `export const BAR_VECTORS: readonly BarVector[] = ${literal(tables.bar)};`,
    "",
    "/** The growing pile's head and foot, for conversations to 600 messages, with none dropped and with 212, from several places of the view. */",
    `export const PILE_VECTORS: readonly PileConversationVector[] = ${literal(tables.piles)};`,
    "",
  ].join("\n");
}

/**
 * Loads the folder, refuses it when a scene throws or the scenes' check
 * refuses one, and makes the module's formatted source.
 *
 * @throws ToolError when the folder is refused or a table cannot be read.
 */
async function makeModule(folder: string): Promise<string> {
  const mockup = loadMockup(folder);
  const thrown = mockup.scenes.flatMap((scene) => {
    const drawn = mockup.drawScene(scene);
    return drawn.error === null ? [] : [`${scene.name}: ${drawn.error}`];
  });
  if (thrown.length > 0) {
    throw new ToolError(
      `scenes threw while drawing:\n  ${thrown.join("\n  ")}`,
    );
  }
  if (mockup.checkProblems.length > 0) {
    throw new ToolError(
      `the scenes' own check refuses:\n  ${mockup.checkProblems.join("\n  ")}`,
    );
  }
  const scene = need(
    mockup.scenes.find((s) => s.name === BASE_SCENE),
    `scene ${BASE_SCENE}`,
  );
  const tables: Tables = {
    figures: figureTables(mockup, scene),
    gauge: gaugeTable(mockup, scene),
    silences: silenceTable(mockup, scene),
    bar: barTable(mockup, scene),
    piles: pileTable(mockup, scene),
  };
  const path = join(WORKTREE_ROOT, OUTPUT);
  const config = await resolveConfig(path);
  return format(vectorsModule(mockup, tables), { ...config, filepath: path });
}

function readCommitted(path: string): string | null {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}

void runTool("lineage-vectors", async () => {
  const args = process.argv.slice(2);
  const isCheck = args[0] === "--check";
  const [folder, ...extra] = isCheck ? args.slice(1) : args;
  if (folder === undefined || extra.length > 0) {
    throw new ToolError(
      "give the mockup's folder: node scripts/lineage-vectors.ts [--check] <folder>",
    );
  }
  const fresh = await makeModule(folder);
  const path = join(WORKTREE_ROOT, OUTPUT);
  if (!isCheck) {
    writeFileSync(path, fresh);
    console.log(`${OUTPUT}: written from ${folder}`);
    return true;
  }
  const found = differences(readCommitted(path), fresh);
  if (found.length === 0) {
    console.log(`${OUTPUT} is what ${folder} gives`);
    return true;
  }
  console.error(
    `${OUTPUT} is not what ${folder} gives:\n  ${found.join("\n  ")}`,
  );
  return false;
});
