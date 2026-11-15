/**
 * Strict readers of a whole page the Lineage mockup drew for one scene: the
 * conversation's rows in order, the standing strip's tone, Send's look, the
 * writing line's kind and the counts on the members key.
 *
 * A reader names every kind of part it accepts and fails on any other, so a
 * part the mockup renames or adds stops the file being written instead of
 * being read as absent. Nothing here knows a drawing rule: a row is a head
 * because the script gave it the head's class, a silence has its ticks
 * because the script drew them.
 *
 * Owns: which drawn classes mean which row, state, tone, look and kind.
 * Delegates: the kind check and the silence's ticks, to `mockup.ts`.
 */

import { ToolError } from "./git.ts";
import { kindOf, need, readSilence, type StandInElement } from "./mockup.ts";

/**
 * The one element inside `page` of class `name`, or null when there is none.
 *
 * @throws ToolError when there are more than one.
 */
function oneOrNone(page: StandInElement, name: string): StandInElement | null {
  const found = page.querySelectorAll(`.${name}`);
  if (found.length > 1) {
    throw new ToolError(
      `the page draws ${String(found.length)} elements of class ${name}, not one`,
    );
  }
  return found[0] ?? null;
}

/**
 * Which of `values` names `element`, by the class `prefix` and the value.
 *
 * @throws ToolError naming `where` when it has none of those classes.
 */
function namedKind<T extends string>(
  element: StandInElement,
  prefix: string,
  values: readonly T[],
  where: string,
): T {
  const kind = kindOf(
    element,
    values.map((value) => `${prefix}${value}`),
    where,
  );
  return need(
    values.find((value) => `${prefix}${value}` === kind),
    `${where}'s kind`,
  );
}

/** The parts of `parent` of each of `kinds`, failing on a part of any other kind. */
function partsOf<K extends string>(
  parent: StandInElement,
  kinds: readonly K[],
  where: string,
): ReadonlyMap<K, readonly StandInElement[]> {
  const parts = new Map<K, StandInElement[]>(kinds.map((k) => [k, []]));
  for (const part of parent.children) {
    parts.get(kindOf(part, kinds, where))?.push(part);
  }
  return parts;
}

/** The one part of `kind` in `parts`, or null; more than one fails. */
function atMostOne<K extends string>(
  parts: ReadonlyMap<K, readonly StandInElement[]>,
  kind: K,
  where: string,
): StandInElement | null {
  const found = parts.get(kind) ?? [];
  if (found.length > 1) {
    throw new ToolError(
      `${where} draws ${String(found.length)} parts of class ${kind}, not one`,
    );
  }
  return found[0] ?? null;
}

/** A message the script was handed, in the order it was handed them: its key and its text. */
export interface HandedMessage {
  readonly key: string;
  readonly text: string;
}

/** The states an own line's status may name. */
export const LINE_STATES = [
  "pending",
  "sent",
  "notDelivered",
  "refused",
] as const;

/** The state an own line's status names. */
export type LineState = (typeof LINE_STATES)[number];

/** One row of the conversation as the script drew it. */
export type DrawnRow =
  | {
      readonly kind: "message";
      /** The handed message's key: its id when delivered, its token when not. */
      readonly key: string;
      readonly isHead: boolean;
      readonly hasTime: boolean;
      readonly isOwn: boolean;
      readonly isDense: boolean;
      /** The own line's state, or null on a delivered message. */
      readonly state: LineState | null;
      /** Drawn as a line of the reader's room before it joined an older one. */
      readonly isBeforeJoin: boolean;
    }
  | {
      readonly kind: "silence";
      readonly ticks: number;
      readonly isBeforeJoin: boolean;
    }
  | {
      /** The moment of a merge that joins. */
      readonly kind: "join";
      /** The key of the marker line the row stands for. */
      readonly key: string;
    }
  | { readonly kind: "arrived" | "left" | "moved" | "joined" | "none" };

const ROW_KINDS = [
  "e-filler",
  "e-overlay-spacer",
  "e-msg",
  "e-silence",
  "e-life-join",
  "e-change-arrived",
  "e-change-left",
  "e-life-moved",
  "e-life-joined",
  "e-none",
] as const;

/** Every class a message row may carry. */
const MESSAGE_ROW_CLASSES = [
  "e-msg",
  "e-msg-dense",
  "e-msg-head",
  "e-msg-own",
  "e-before-join",
];

/** The parts the script adds to a message row before a join, after the row's own three. */
const BEFORE_JOIN_PARTS = ["e-cover-join", "e-vline-old", "e-vline-room"];

/**
 * Checks the parts a message row holds: its gutter, its figure's column and
 * its body, and, before a join, the parts the script adds there.
 *
 * @throws ToolError when it holds another part, or the parts of a join
 * without being marked before one.
 */
function checkRowParts(
  row: StandInElement,
  isBeforeJoin: boolean,
  where: string,
): void {
  const kinds = row.children.map((part) =>
    kindOf(
      part,
      ["e-gutter", "e-markcol", "e-body", "e-gutter-cover", "e-vline"],
      where,
    ),
  );
  const own = kinds.slice(0, 3).join(" ");
  const added = row.children.slice(3);
  const isJoinForm =
    added.length === BEFORE_JOIN_PARTS.length &&
    added.every((part, i) =>
      part.classList.contains(BEFORE_JOIN_PARTS[i] ?? ""),
    );
  if (
    own !== "e-gutter e-markcol e-body" ||
    (isBeforeJoin ? !isJoinForm : added.length > 0)
  ) {
    throw new ToolError(
      `${where} holds the parts ${kinds.join(", ")}, which are not a message row's${isBeforeJoin ? " before a join" : ""}`,
    );
  }
}

/**
 * Reads one message row, checking that it shows the text of `handed` and
 * holds nothing it does not name.
 *
 * @throws ToolError when its text is not the handed message's, it carries a
 * class or holds a part a message row does not, or its classes and its parts
 * disagree on whether it heads a run or is the reader's own.
 */
function messageRowOf(row: StandInElement, handed: HandedMessage): DrawnRow {
  const where = `the row of ${handed.key}`;
  const unknown = row
    .classes()
    .filter((name) => !MESSAGE_ROW_CLASSES.includes(name));
  if (unknown.length > 0) {
    throw new ToolError(`${where} has the classes ${unknown.join(", ")}`);
  }
  const isDense = row.classList.contains("e-msg-dense");
  const isHead = row.classList.contains("e-msg-head");
  const isOwn = row.classList.contains("e-msg-own");
  const isBeforeJoin = row.classList.contains("e-before-join");
  checkRowParts(row, isBeforeJoin, where);
  const [gutter, markCol, body] = row.children;
  const knots = partsOf(
    need(gutter, "gutter"),
    ["e-knot"],
    `${where}'s gutter`,
  );
  const marks = partsOf(need(markCol, "figure's column"), ["e-mark"], where);
  const parts = partsOf(
    need(body, "body"),
    ["e-head", "e-text", "e-status", "e-retry"],
    `${where}'s body`,
  );
  const head = atMostOne(parts, "e-head", where);
  const text = need(atMostOne(parts, "e-text", where), `text of ${handed.key}`);
  const status = atMostOne(parts, "e-status", where);
  const shown = text.textContent;
  const isShown = isDense
    ? shown.endsWith(` ${handed.text}`)
    : shown === handed.text;
  if (!isShown) {
    throw new ToolError(
      `${where} does not show its text: the rows are not in the order the messages were handed`,
    );
  }
  const hasKnot = atMostOne(knots, "e-knot", where) !== null;
  const hasMark = atMostOne(marks, "e-mark", where) !== null;
  if (
    (isDense ? head !== null : isHead !== (head !== null)) ||
    hasKnot !== (isOwn && isHead) ||
    hasMark !== (isHead || isDense)
  ) {
    throw new ToolError(
      `${where}'s classes and parts disagree: head ${String(isHead)}, own ${String(isOwn)}, dense ${String(isDense)}`,
    );
  }
  let hasTime = false;
  if (head !== null) {
    const headParts = partsOf(head, ["e-sender", "e-time"], `${where}'s head`);
    need(atMostOne(headParts, "e-sender", where), `sender of ${handed.key}`);
    hasTime = atMostOne(headParts, "e-time", where) !== null;
  }
  return {
    kind: "message",
    key: handed.key,
    isHead,
    hasTime,
    isOwn,
    isDense,
    state:
      status === null
        ? null
        : namedKind(status, "e-status-", LINE_STATES, `${where}'s status`),
    isBeforeJoin,
  };
}

/**
 * The conversation's rows, in the order drawn; null when the page draws no
 * conversation.
 *
 * Message rows are matched to `handed` in order, since the script draws a
 * prefix of what it was handed (the rest lies below the view), and join rows
 * to `markerKeys` in order. The space above the first row and the copy of the
 * overlay at the foot are drawing, not rows, and are left out.
 *
 * @throws ToolError on a row of a kind it does not know, a message row whose
 * text is not the next handed message's, or join rows that are not one for
 * each marker key.
 */
export function readRows(
  page: StandInElement,
  handed: readonly HandedMessage[],
  markerKeys: readonly string[],
): readonly DrawnRow[] | null {
  const transcript = oneOrNone(page, "e-transcript");
  if (transcript === null) {
    return null;
  }
  const rows: DrawnRow[] = [];
  let messages = 0;
  let joins = 0;
  for (const row of transcript.children) {
    const kind = kindOf(row, ROW_KINDS, "the conversation");
    switch (kind) {
      case "e-filler":
      case "e-overlay-spacer":
        break;
      case "e-msg": {
        const next = need(handed[messages], "message handed for a drawn row");
        rows.push(messageRowOf(row, next));
        messages += 1;
        break;
      }
      case "e-silence":
        rows.push({
          kind: "silence",
          ticks: Number(readSilence(row)["ticks"]),
          isBeforeJoin: row.classList.contains("e-before-join"),
        });
        break;
      case "e-life-join":
        rows.push({
          kind: "join",
          key: need(markerKeys[joins], "marker line for a drawn join"),
        });
        joins += 1;
        break;
      case "e-change-arrived":
        rows.push({ kind: "arrived" });
        break;
      case "e-change-left":
        rows.push({ kind: "left" });
        break;
      case "e-life-moved":
        rows.push({ kind: "moved" });
        break;
      case "e-life-joined":
        rows.push({ kind: "joined" });
        break;
      case "e-none":
        rows.push({ kind: "none" });
        break;
    }
  }
  if (joins !== markerKeys.length) {
    throw new ToolError(
      `the conversation draws ${String(joins)} joins for ${String(markerKeys.length)} marker lines`,
    );
  }
  return rows;
}

/** The standing strip's tones. */
export const STRIP_TONES = ["quiet", "warning", "danger"] as const;

/** The standing strip's tone. */
export type StripTone = (typeof STRIP_TONES)[number];

/** Send's looks. */
export const SEND_LOOKS = ["off", "ready", "quiet"] as const;

/** Send's look. */
export type SendLook = (typeof SEND_LOOKS)[number];

/** The writing line's kinds. */
export const LINE_KINDS = ["room", "dashed", "dotted"] as const;

/** The writing line's kind. */
export type LineKind = (typeof LINE_KINDS)[number];

/** The standing strip's tone, or null when the page draws none. */
export function readStripTone(page: StandInElement): StripTone | null {
  const strip = oneOrNone(page, "e-strip");
  return strip === null
    ? null
    : namedKind(strip, "e-strip-", STRIP_TONES, "the strip");
}

/** Send's look, or null when the page draws no composer. */
export function readSendLook(page: StandInElement): SendLook | null {
  const send = oneOrNone(page, "e-send");
  return send === null ? null : namedKind(send, "e-send-", SEND_LOOKS, "Send");
}

/** The writing line's kind, or null when the page draws no composer. */
export function readLineKind(page: StandInElement): LineKind | null {
  const line = oneOrNone(page, "e-baseline");
  return line === null
    ? null
    : namedKind(line, "e-baseline-", LINE_KINDS, "the writing line");
}

/** The counts on the members key. */
export interface MembersCounts {
  readonly here: number;
  /** 0 when the key draws no count away. */
  readonly away: number;
}

/**
 * The number a count's text holds, as "12 here" or "3 away".
 *
 * @throws ToolError when the text is not a number and `word`.
 */
function countIn(element: StandInElement, word: string): number {
  const match = new RegExp(`^(\\d+) ${word}$`, "u").exec(element.textContent);
  if (match?.[1] === undefined) {
    throw new ToolError(
      `the members key says "${element.textContent}", not a number ${word}`,
    );
  }
  return Number(match[1]);
}

/** The counts on the members key, or null when the page draws no members key. */
export function readMembersCounts(page: StandInElement): MembersCounts | null {
  const key = oneOrNone(page, "e-members-ctl");
  if (key === null) {
    return null;
  }
  const counts = need(key.querySelector(".e-counts"), "members key's counts");
  let here: number | null = null;
  let away = 0;
  for (const part of counts.children) {
    if (kindOf(part, ["e-here", "e-away"], "the members key") === "e-here") {
      here = countIn(part, "here");
    } else {
      away = countIn(part, "away");
    }
  }
  return { here: need(here, "count here on the members key"), away };
}
