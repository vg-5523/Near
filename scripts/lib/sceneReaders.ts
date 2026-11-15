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
 * Owns: which drawn classes mean which row, tone, look and kind.
 */

import { ToolError } from "./git.ts";
import { need, type StandInElement } from "./mockup.ts";

/**
 * Which of `kinds` names `element`: the first of them among its classes.
 *
 * @throws ToolError naming `where` when it has none of them.
 */
function kindOf<K extends string>(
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

/** A message the script was handed, in the order it was handed them: its key and its text. */
export interface HandedMessage {
  readonly key: string;
  readonly text: string;
}

/** The state an own line's status names, as the script drew it. */
const STATUS_KINDS = [
  "e-status-pending",
  "e-status-sent",
  "e-status-notDelivered",
  "e-status-refused",
] as const;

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
      readonly state: string | null;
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

/** The state an own line's status row names, or null when the row has none. */
function statusOf(row: StandInElement, where: string): string | null {
  const statuses = row.querySelectorAll(".e-status");
  const [status] = statuses;
  if (status === undefined) {
    return null;
  }
  if (statuses.length > 1) {
    throw new ToolError(`${where} draws more than one status`);
  }
  return kindOf(status, STATUS_KINDS, `${where}'s status`).slice(
    "e-status-".length,
  );
}

/** The ticks a silence's row says and draws, which must be the same. */
function ticksOf(row: StandInElement): number {
  const where = "a silence";
  let drawn = 0;
  for (const part of row.children) {
    if (
      kindOf(part, ["e-gutter-cover", "e-vline", "e-hbar-tick"], where) ===
      "e-hbar-tick"
    ) {
      drawn += 1;
    }
  }
  const said = Number(
    need(row.getAttribute("data-silence-ticks"), "data-silence-ticks"),
  );
  if (said !== drawn) {
    throw new ToolError(
      `${where} says ${String(said)} ticks and draws ${String(drawn)}`,
    );
  }
  return said;
}

/**
 * Reads one message row, checking that it shows the text of `handed`.
 *
 * @throws ToolError when its text is not the handed message's.
 */
function messageRowOf(row: StandInElement, handed: HandedMessage): DrawnRow {
  const where = `the row of ${handed.key}`;
  const isDense = row.classList.contains("e-msg-dense");
  const text = need(row.querySelector(".e-text"), `text of ${handed.key}`);
  const shown = text.textContent;
  const isShown = isDense
    ? shown.endsWith(` ${handed.text}`)
    : shown === handed.text;
  if (!isShown) {
    throw new ToolError(
      `${where} does not show its text: the rows are not in the order the messages were handed`,
    );
  }
  const head = row.querySelector(".e-head");
  return {
    kind: "message",
    key: handed.key,
    isHead: row.classList.contains("e-msg-head"),
    hasTime: (head?.querySelector(".e-time") ?? null) !== null,
    isOwn: row.classList.contains("e-msg-own"),
    isDense,
    state: statusOf(row, where),
    isBeforeJoin: row.classList.contains("e-before-join"),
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
          ticks: ticksOf(row),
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

/** The standing strip's tone, or null when the page draws none. */
export function readStripTone(page: StandInElement): string | null {
  const strip = oneOrNone(page, "e-strip");
  return strip === null
    ? null
    : kindOf(
        strip,
        ["e-strip-quiet", "e-strip-warning", "e-strip-danger"],
        "the strip",
      ).slice("e-strip-".length);
}

/** Send's look, or null when the page draws no composer. */
export function readSendLook(page: StandInElement): string | null {
  const send = oneOrNone(page, "e-send");
  return send === null
    ? null
    : kindOf(
        send,
        ["e-send-off", "e-send-ready", "e-send-quiet"],
        "Send",
      ).slice("e-send-".length);
}

/** The writing line's kind, or null when the page draws no composer. */
export function readLineKind(page: StandInElement): string | null {
  const line = oneOrNone(page, "e-baseline");
  return line === null
    ? null
    : kindOf(
        line,
        ["e-baseline-room", "e-baseline-dashed", "e-baseline-dotted"],
        "the writing line",
      ).slice("e-baseline-".length);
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
