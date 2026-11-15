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

/** An element of `className` holding `children`, with `attributes` and text. */
function part(
  className: string,
  children: readonly StandInElement[] = [],
  options: {
    readonly attributes?: Readonly<Record<string, string>>;
    readonly text?: string;
  } = {},
): StandInElement {
  const element = document.createElement("div");
  element.className = className;
  for (const [name, value] of Object.entries(options.attributes ?? {})) {
    element.setAttribute(name, value);
  }
  if (options.text !== undefined) {
    element.appendChild(document.createTextNode(options.text));
  }
  for (const child of children) {
    element.appendChild(child);
  }
  return element;
}

/** A message row in the script's shape. */
function message(
  text: string,
  options: {
    readonly head?: boolean;
    readonly time?: boolean;
    readonly own?: boolean;
    readonly status?: string;
    readonly className?: string;
  } = {},
): StandInElement {
  const head = options.head ?? false;
  const classes = [
    "e-msg",
    head ? "e-msg-head" : "",
    options.own === true ? "e-msg-own" : "",
    options.className ?? "",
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
  ]);
  return part(classes.join(" "), [part("e-gutter"), part("e-markcol"), body]);
}

/** A dense message row, whose text holds the sender's name before the message. */
function denseMessage(text: string): StandInElement {
  const p = part("e-text e-text-dense", [
    part("e-inline-name", [], { text: "Curious Otter" }),
  ]);
  p.appendChild(document.createTextNode(` ${text}`));
  return part("e-msg e-msg-dense", [
    part("e-gutter"),
    part("e-markcol"),
    part("e-body", [p]),
  ]);
}

/** A silence row saying `said` ticks and drawing `drawn`, with `extra` parts. */
function silence(
  said: number,
  drawn: number,
  options: {
    readonly extra?: readonly StandInElement[];
    readonly className?: string;
  } = {},
): StandInElement {
  return part(
    `e-silence${options.className === undefined ? "" : ` ${options.className}`}`,
    [
      part("e-gutter-cover"),
      part("e-vline e-vline-dashed"),
      ...Array.from({ length: drawn }, () => part("e-hbar e-hbar-tick")),
      ...(options.extra ?? []),
    ],
    { attributes: { "data-silence-ticks": String(said) } },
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
        message("first", { head: true, time: true }),
        message("second"),
        silence(3, 3, { className: "e-before-join" }),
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
        isBeforeJoin: false,
      },
      {
        kind: "message",
        key: "1-2",
        isHead: false,
        hasTime: false,
        isOwn: false,
        isDense: false,
        state: null,
        isBeforeJoin: false,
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

  it("reads a silence before a join, whose row holds the old line and the room's beside its own", () => {
    const rows = readRows(
      page([
        silence(2, 2, {
          className: "e-before-join",
          extra: [
            part("e-gutter-cover e-cover-join"),
            part("e-vline e-vline-old-dashed"),
            part("e-vline e-vline-room"),
          ],
        }),
      ]),
      HANDED,
      [],
    );
    expect(rows).toEqual([{ kind: "silence", ticks: 2, isBeforeJoin: true }]);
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
