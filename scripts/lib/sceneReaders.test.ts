/**
 * Tests of the readers of a whole drawn scene. The pages are made up here in
 * the script's shapes, since the gate reads nothing outside the repository.
 */

import { describe, expect, it } from "vitest";
import { ToolError } from "./git.ts";
import { makeDocument, type StandInElement } from "./mockup.ts";
import {
  readLineKind,
  readMembersCounts,
  readRows,
  readSendLook,
  readStripTone,
} from "./sceneReaders.ts";

const document = makeDocument();

/** An element of `className` holding `children`, with `attributes`, `style` and text. */
function part(
  className: string,
  children: readonly StandInElement[] = [],
  options: {
    readonly attributes?: Readonly<Record<string, string>>;
    readonly style?: Readonly<Record<string, number>>;
    readonly text?: string;
  } = {},
): StandInElement {
  const element = document.createElement("div");
  element.className = className;
  for (const [name, value] of Object.entries(options.attributes ?? {})) {
    element.setAttribute(name, value);
  }
  for (const [key, value] of Object.entries(options.style ?? {})) {
    element.style[key] = `${String(value)}px`;
  }
  if (options.text !== undefined) {
    element.appendChild(document.createTextNode(options.text));
  }
  for (const child of children) {
    element.appendChild(child);
  }
  return element;
}

/** What the script adds to a row before a join, message or silence, after the row's own parts. */
function beforeJoinParts(isSilence: boolean): readonly StandInElement[] {
  return [
    part("e-gutter-cover e-cover-join"),
    part(isSilence ? "e-vline e-vline-old-dashed" : "e-vline e-vline-old"),
    part("e-vline e-vline-room"),
  ];
}

/** A message row in the script's shape: a knot on the reader's own head, a figure on every head. */
function message(
  text: string,
  options: {
    readonly head?: boolean;
    readonly time?: boolean;
    readonly own?: boolean;
    readonly status?: string;
    readonly isBeforeJoin?: boolean;
    readonly classes?: readonly string[];
    readonly bodyExtra?: readonly StandInElement[];
  } = {},
): StandInElement {
  const head = options.head ?? false;
  const own = options.own ?? false;
  const isBeforeJoin = options.isBeforeJoin ?? false;
  const classes = [
    "e-msg",
    head ? "e-msg-head" : "",
    own ? "e-msg-own" : "",
    isBeforeJoin ? "e-before-join" : "",
    ...(options.classes ?? []),
  ].filter((name) => name.length > 0);
  const body = part("e-body", [
    ...(head
      ? [
          part("e-head", [
            part("e-sender", [], { text: "Curious Otter" }),
            ...(options.time === true
              ? [part("e-time", [], { text: "16:28" })]
              : []),
          ]),
        ]
      : []),
    part("e-text", [], { text }),
    ...(options.status === undefined
      ? []
      : [part(`e-status e-status-${options.status}`)]),
    ...(options.bodyExtra ?? []),
  ]);
  return part(classes.join(" "), [
    part("e-gutter", own && head ? [part("e-knot")] : []),
    part("e-markcol", head ? [part("e-mark")] : []),
    body,
    ...(isBeforeJoin ? beforeJoinParts(false) : []),
  ]);
}

/** A dense message row, whose text holds the sender's name before the message. */
function denseMessage(text: string): StandInElement {
  const p = part("e-text e-text-dense", [
    part("e-inline-name", [], { text: "Curious Otter" }),
  ]);
  p.appendChild(document.createTextNode(` ${text}`));
  return part("e-msg e-msg-dense", [
    part("e-gutter"),
    part("e-markcol", [part("e-mark")]),
    part("e-body", [p]),
  ]);
}

/** A silence row saying `said` ticks and drawing `drawn`, before a join or not, with `extra` parts. */
function silence(
  said: number,
  drawn: number,
  options: {
    readonly extra?: readonly StandInElement[];
    readonly isBeforeJoin?: boolean;
  } = {},
): StandInElement {
  const height = 12 + said * 5;
  const isBeforeJoin = options.isBeforeJoin ?? false;
  return part(
    `e-silence${isBeforeJoin ? " e-before-join" : ""}`,
    [
      part("e-gutter-cover"),
      part("e-vline e-vline-dashed", [], {
        style: { left: 19, top: 0, height, borderLeftWidth: 2 },
      }),
      ...Array.from({ length: drawn }, (_, i) =>
        part("e-hbar e-hbar-tick", [], {
          style: { left: 24, top: 7 + i * 5, width: 8, height: 2 },
        }),
      ),
      ...(options.extra ?? []),
      ...(isBeforeJoin ? beforeJoinParts(true) : []),
    ],
    {
      attributes: { "data-silence-ticks": String(said) },
      style: { height },
    },
  );
}

/** A page whose conversation holds `rows`. */
function page(rows: readonly StandInElement[]): StandInElement {
  return part("e-page e-root", [
    part("e-main", [part("e-transcript", [part("e-filler"), ...rows])]),
  ]);
}

const HANDED = [
  { key: "1-1", text: "first" },
  { key: "1-2", text: "second" },
  { key: "tok", text: "mine" },
];

describe("the rows of a drawn conversation", () => {
  it("reads messages, silences and the merge's rows in order, matched to what was handed", () => {
    const rows = readRows(
      page([
        message("first", { head: true, time: true, isBeforeJoin: true }),
        message("second", { isBeforeJoin: true }),
        silence(3, 3, { isBeforeJoin: true }),
        part("e-life e-life-join"),
        message("mine", { head: true, own: true, status: "pending" }),
        part("e-change e-change-arrived"),
        part("e-change e-change-left"),
        part("e-life e-life-moved"),
        part("e-life e-life-joined"),
        part("e-none"),
        part("e-overlay e-overlay-spacer"),
      ]),
      HANDED,
      ["merged:1-9"],
    );
    expect(rows).toEqual([
      {
        kind: "message",
        key: "1-1",
        isHead: true,
        hasTime: true,
        isOwn: false,
        isDense: false,
        state: null,
        isBeforeJoin: true,
      },
      {
        kind: "message",
        key: "1-2",
        isHead: false,
        hasTime: false,
        isOwn: false,
        isDense: false,
        state: null,
        isBeforeJoin: true,
      },
      { kind: "silence", ticks: 3, isBeforeJoin: true },
      { kind: "join", key: "merged:1-9" },
      {
        kind: "message",
        key: "tok",
        isHead: true,
        hasTime: false,
        isOwn: true,
        isDense: false,
        state: "pending",
        isBeforeJoin: false,
      },
      { kind: "arrived" },
      { kind: "left" },
      { kind: "moved" },
      { kind: "joined" },
      { kind: "none" },
    ]);
  });

  it("reads a dense row by the text after the sender's name", () => {
    expect(readRows(page([denseMessage("first")]), HANDED, [])).toMatchObject([
      { kind: "message", key: "1-1", isDense: true },
    ]);
  });

  it("reads a refused own line with its way to retry", () => {
    expect(
      readRows(
        page([
          message("first", {
            head: true,
            own: true,
            status: "refused",
            bodyExtra: [part("e-btn2 e-retry")],
          }),
        ]),
        HANDED,
        [],
      ),
    ).toMatchObject([{ kind: "message", isOwn: true, state: "refused" }]);
  });

  it("refuses a message row carrying a class or holding a part it does not name, as a renamed one would be", () => {
    const refused = (row: StandInElement) => () =>
      readRows(page([row]), HANDED, []);
    expect(refused(message("first", { classes: ["e-msg-heading"] }))).toThrow(
      "e-msg-heading",
    );
    expect(refused(message("first", { bodyExtra: [part("e-stamp")] }))).toThrow(
      "e-stamp",
    );
    const head = message("first", { head: true, time: true });
    head.querySelector(".e-head")?.appendChild(part("e-when"));
    expect(refused(head)).toThrow("e-when");
    const extraPart = message("first");
    extraPart.appendChild(part("e-vline e-vline-room"));
    expect(refused(extraPart)).toThrow("not a message row's");
  });

  it("refuses a row whose head class and head part disagree, as a renamed head would be", () => {
    const noHeadPart = message("first", { head: true });
    const body = noHeadPart.querySelector(".e-body");
    const headPart = noHeadPart.querySelector(".e-head");
    if (body === null || headPart === null) {
      throw new Error("the made-up row has no body or head");
    }
    body.childNodes.splice(body.childNodes.indexOf(headPart), 1);
    expect(() => readRows(page([noHeadPart]), HANDED, [])).toThrow("disagree");
    const noHeadClass = message("first", { head: true });
    noHeadClass.className = "e-msg";
    expect(() => readRows(page([noHeadClass]), HANDED, [])).toThrow("disagree");
  });

  it("refuses a row before a join without the parts the script adds there, and those parts on a row not before one", () => {
    const bare = message("first");
    bare.classList.add("e-before-join");
    expect(() => readRows(page([bare]), HANDED, [])).toThrow("before a join");
    const unmarked = message("first", { isBeforeJoin: true });
    unmarked.className = "e-msg";
    expect(() => readRows(page([unmarked]), HANDED, [])).toThrow(
      "not a message row's",
    );
  });

  it("is null for a page with no conversation", () => {
    expect(readRows(part("e-page e-root"), HANDED, [])).toBeNull();
  });

  it("refuses a row it does not know, as a renamed row would be", () => {
    expect(() => readRows(page([part("e-msg-renamed")]), HANDED, [])).toThrow(
      ToolError,
    );
  });

  it("refuses a message row whose text is not the next handed message's", () => {
    expect(() => readRows(page([message("second")]), HANDED, [])).toThrow(
      /not in the order/u,
    );
  });

  it("refuses more message rows than were handed", () => {
    expect(() => readRows(page([message("first")]), [], [])).toThrow(ToolError);
  });

  it("refuses join rows that are not one for each marker line", () => {
    expect(() => readRows(page([]), HANDED, ["merged:1-9"])).toThrow(
      /0 joins for 1 marker/u,
    );
    expect(() =>
      readRows(page([part("e-life e-life-join")]), HANDED, []),
    ).toThrow(ToolError);
  });

  it("refuses a silence whose ticks drawn are not the ticks it says, or holding a part it does not know", () => {
    expect(() => readRows(page([silence(3, 2)]), HANDED, [])).toThrow(
      /says 3 ticks and draws 2/u,
    );
    expect(() =>
      readRows(page([silence(1, 1, { extra: [part("e-dot")] })]), HANDED, []),
    ).toThrow(ToolError);
  });

  it("refuses a status of a kind it does not know", () => {
    expect(() =>
      readRows(page([message("first", { status: "lost" })]), HANDED, []),
    ).toThrow(ToolError);
  });
});

describe("the strip, Send, the writing line and the members key", () => {
  const drawn = part("e-page e-root", [
    part("e-strip-band", [part("e-strip e-strip-warning")]),
    part("e-composer", [
      part("e-composer-inner", [
        part("e-baseline e-baseline-dashed"),
        part("e-send e-send-off"),
      ]),
    ]),
    part("e-ctl e-members-ctl", [
      part("e-few"),
      part("e-counts", [
        part("e-here", [], { text: "11 here" }),
        part("e-away", [], { text: "1 away" }),
      ]),
    ]),
  ]);

  it("read the tone, the look, the kind and the counts the script drew", () => {
    expect(readStripTone(drawn)).toBe("warning");
    expect(readSendLook(drawn)).toBe("off");
    expect(readLineKind(drawn)).toBe("dashed");
    expect(readMembersCounts(drawn)).toEqual({ here: 11, away: 1 });
  });

  it("are null where the page draws none, and nobody away is 0 away", () => {
    const bare = part("e-page e-root", [
      part("e-ctl e-members-ctl", [
        part("e-counts", [part("e-here", [], { text: "2 here" })]),
      ]),
    ]);
    expect(readStripTone(bare)).toBeNull();
    expect(readSendLook(bare)).toBeNull();
    expect(readLineKind(bare)).toBeNull();
    expect(readMembersCounts(bare)).toEqual({ here: 2, away: 0 });
    expect(readMembersCounts(part("e-page"))).toBeNull();
  });

  it("refuse a tone, a look or a kind they do not know, and two of one part", () => {
    expect(() =>
      readStripTone(part("p", [part("e-strip e-strip-loud")])),
    ).toThrow(ToolError);
    expect(() => readSendLook(part("p", [part("e-send e-send-on")]))).toThrow(
      ToolError,
    );
    expect(() =>
      readLineKind(part("p", [part("e-baseline e-baseline-wavy")])),
    ).toThrow(ToolError);
    expect(() =>
      readSendLook(
        part("p", [part("e-send e-send-off"), part("e-send e-send-off")]),
      ),
    ).toThrow(/2 elements/u);
  });

  it("refuse a count that is not a number, or a part of the counts they do not know", () => {
    const counts = (children: readonly StandInElement[]) =>
      part("p", [part("e-members-ctl", [part("e-counts", children)])]);
    expect(() =>
      readMembersCounts(counts([part("e-here", [], { text: "many here" })])),
    ).toThrow(/not a number here/u);
    expect(() =>
      readMembersCounts(
        counts([part("e-here", [], { text: "2 here" }), part("e-gone")]),
      ),
    ).toThrow(ToolError);
    expect(() => readMembersCounts(counts([]))).toThrow(ToolError);
  });
});
