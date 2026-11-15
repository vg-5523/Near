/**
 * Draws the ground: every user's dot coloured by the group the calculation put them
 * in, each group's room number, width and formation distance, each joiner's join
 * distance, the lines of the room width limit, and a scale bar.
 *
 * It draws only what the calculation returned. A founding member is a filled dot,
 * a member who joined is a ring with its join distance beside it, and a user the
 * calculation listed as unplaced is a grey cross. A user out for width has a black
 * ring around their dot. A thin line in the group's colour joins its two farthest
 * dots, and a dashed grey line joins two dots within the link distance that share
 * no group. A dot the result puts in neither stops the drawing with an error. When
 * the calculation refused its parameters, every dot is drawn plain grey.
 *
 * Every distance it shows comes from `@proximity/shared` (`farthestPair` and
 * `partedPairs`): the page measures nothing itself.
 *
 * Owns: how the ground looks.
 * Delegates: group colours and the reading of a group's members, to `group-look.ts`.
 */

import {
  farthestPair,
  partedPairs,
  type GroupsResult,
  type Position,
} from "@proximity/shared";
import {
  ResultMismatchError,
  formatMetres,
  groupColour,
  joinersOf,
  lowestFoundingMemberId,
} from "./group-look.ts";
import { toCanvas, type Viewport } from "./viewport.ts";

/** A user the person placed on the page. */
export interface Dot {
  readonly userId: string;
  readonly position: Position;
}

/** What the last run of the calculation gave: its result, or the reason it refused. */
export type Outcome =
  | {
      readonly kind: "grouped";
      readonly result: GroupsResult;
      /** Each group's room number, by the group's place in the result. */
      readonly groupNumbers: readonly number[];
      /** The link distance the result was calculated with, for the dashed lines. */
      readonly linkDistanceM: number;
    }
  | { readonly kind: "refused"; readonly reason: string };

const DOT_RADIUS_PX = 6;
const RING_WIDTH_PX = 2.5;
const CROSS_HALF_PX = 5;
const CROSS_WIDTH_PX = 2;
/** How far outside a dot the ring of one out for width is drawn. */
const OUT_RING_GAP_PX = 3;
const OUT_RING_WIDTH_PX = 2;
const FARTHEST_LINE_PX = 1;
const PARTED_LINE_PX = 1.5;
const PARTED_DASH_PX = [5, 4] as const;
const OUT_RING_COLOUR = "#000000";
const PARTED_COLOUR = "#999999";
/** How far right of a dot's centre its labels start. */
const LABEL_OFFSET_X_PX = DOT_RADIUS_PX + 3;
/** How far below a dot's centre its id is written, and how far above its group's formation distance. */
const LABEL_OFFSET_Y_PX = 12;
const SCALE_BAR_MARGIN_PX = 16;
const SCALE_BAR_TICK_PX = 6;
const SCALE_BAR_TEXT_GAP_PX = 8;
const SCALE_BAR_LINE_PX = 2;
const SCALE_BAR_TARGET_PX = 140;
const UNPLACED_COLOUR = "#888888";
const REFUSED_COLOUR = "#aaaaaa";
const BACKGROUND_COLOUR = "#ffffff";
const TEXT_COLOUR = "#333333";
const LABEL_FONT = "12px system-ui, sans-serif";
const GROUP_LABEL_FONT = "bold 12px system-ui, sans-serif";

/** How one user is drawn, read off the result. */
type Look =
  | { readonly kind: "founding"; readonly colour: string }
  | {
      readonly kind: "joined";
      readonly colour: string;
      readonly joinDistanceM: number;
    }
  | { readonly kind: "unplaced" };

/** A group's room number and width as its label writes them. */
export function roomLabel(roomNumber: number, widthM: number | null): string {
  const width =
    widthM === null ? "" : ` · ${formatMetres(Math.round(widthM))} m wide`;
  return `room ${String(roomNumber)}${width}`;
}

/** The dots of `memberIds`, in that order; ids with no dot are passed over. */
export function dotsOf(
  dots: readonly Dot[],
  memberIds: readonly string[],
): Dot[] {
  const byId = new Map(dots.map((dot) => [dot.userId, dot]));
  return memberIds.flatMap((userId) => {
    const dot = byId.get(userId);
    return dot === undefined ? [] : [dot];
  });
}

/** Every listed user's look, and the label beside each group's lowest founding member. */
function readResult(
  result: GroupsResult,
  groupNumbers: readonly number[],
  dots: readonly Dot[],
): {
  looks: Map<string, Look>;
  labels: Map<string, { colour: string; text: string }>;
} {
  const looks = new Map<string, Look>();
  const labels = new Map<string, { colour: string; text: string }>();
  for (const [place, group] of result.groups.entries()) {
    const labelledId = lowestFoundingMemberId(group);
    const colour = groupColour(labelledId);
    for (const member of group.members) {
      if (member.isFoundingMember) {
        looks.set(member.userId, { kind: "founding", colour });
      }
    }
    for (const joiner of joinersOf(group)) {
      looks.set(joiner.userId, {
        kind: "joined",
        colour,
        joinDistanceM: joiner.joinDistanceM,
      });
    }
    const widthM =
      farthestPair(
        dotsOf(
          dots,
          group.members.map((member) => member.userId),
        ),
      )?.widthM ?? null;
    labels.set(labelledId, {
      colour,
      text: `${roomLabel(groupNumbers[place] ?? 0, widthM)} · formed at ${formatMetres(group.formationDistanceM)} m`,
    });
  }
  for (const userId of result.unplacedUserIds) {
    looks.set(userId, { kind: "unplaced" });
  }
  return { looks, labels };
}

/**
 * Draws the whole scene on `context`, whose transform maps CSS pixels to device pixels.
 *
 * @throws ResultMismatchError when a dot is in no group and not listed as unplaced.
 */
export function drawScene(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  dots: readonly Dot[],
  outcome: Outcome,
  isShowingIds: boolean,
): void {
  drawBlank(context, viewport);

  const { looks, labels } =
    outcome.kind === "grouped"
      ? readResult(outcome.result, outcome.groupNumbers, dots)
      : {
          looks: null,
          labels: new Map<string, { colour: string; text: string }>(),
        };
  if (outcome.kind === "grouped") {
    drawWidthLines(context, viewport, dots, outcome);
  }
  const outForWidth = new Set(
    outcome.kind === "grouped" ? outcome.result.outForWidthUserIds : [],
  );

  context.font = LABEL_FONT;
  context.textBaseline = "middle";
  for (const dot of dots) {
    const at = toCanvas(viewport, dot.position);
    if (looks === null) {
      fillDot(context, at.x, at.y, REFUSED_COLOUR);
    } else {
      const look = looks.get(dot.userId);
      if (look === undefined) {
        throw new ResultMismatchError(
          "A user on the page is in no group and not listed as unplaced.",
        );
      }
      drawUser(context, at.x, at.y, look);
      if (outForWidth.has(dot.userId)) {
        context.strokeStyle = OUT_RING_COLOUR;
        context.lineWidth = OUT_RING_WIDTH_PX;
        context.beginPath();
        context.arc(
          at.x,
          at.y,
          DOT_RADIUS_PX + OUT_RING_GAP_PX,
          0,
          2 * Math.PI,
        );
        context.stroke();
      }
    }
    if (isShowingIds) {
      context.fillStyle = TEXT_COLOUR;
      context.fillText(
        dot.userId,
        at.x + LABEL_OFFSET_X_PX,
        at.y + LABEL_OFFSET_Y_PX,
      );
    }
  }

  context.font = GROUP_LABEL_FONT;
  for (const dot of dots) {
    const label = labels.get(dot.userId);
    if (label !== undefined) {
      const at = toCanvas(viewport, dot.position);
      context.fillStyle = label.colour;
      context.fillText(
        label.text,
        at.x + LABEL_OFFSET_X_PX,
        at.y - LABEL_OFFSET_Y_PX,
      );
    }
  }

  drawScaleBar(context, viewport);
}

/** The thin line across each group's two farthest dots, and the dashed lines between dots within the link distance that share no group. */
function drawWidthLines(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  dots: readonly Dot[],
  outcome: Extract<Outcome, { kind: "grouped" }>,
): void {
  const byId = new Map(dots.map((dot) => [dot.userId, dot]));
  const line = (a: string, b: string): void => {
    const from = byId.get(a);
    const to = byId.get(b);
    if (from === undefined || to === undefined) {
      return;
    }
    const start = toCanvas(viewport, from.position);
    const end = toCanvas(viewport, to.position);
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
  };
  context.lineWidth = FARTHEST_LINE_PX;
  for (const group of outcome.result.groups) {
    const pair = farthestPair(
      dotsOf(
        dots,
        group.members.map((member) => member.userId),
      ),
    );
    if (pair !== null) {
      context.strokeStyle = groupColour(lowestFoundingMemberId(group));
      line(pair.userIdA, pair.userIdB);
    }
  }
  context.strokeStyle = PARTED_COLOUR;
  context.lineWidth = PARTED_LINE_PX;
  context.setLineDash([...PARTED_DASH_PX]);
  for (const [a, b] of partedPairs(
    dots,
    outcome.result,
    outcome.linkDistanceM,
  )) {
    line(a, b);
  }
  context.setLineDash([]);
}

/** Clears the ground to its background, with no dots and no scale bar. */
export function drawBlank(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
): void {
  context.fillStyle = BACKGROUND_COLOUR;
  context.fillRect(0, 0, viewport.widthPx, viewport.heightPx);
}

function drawUser(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: Look,
): void {
  switch (look.kind) {
    case "unplaced":
      context.strokeStyle = UNPLACED_COLOUR;
      context.lineWidth = CROSS_WIDTH_PX;
      context.beginPath();
      context.moveTo(x - CROSS_HALF_PX, y - CROSS_HALF_PX);
      context.lineTo(x + CROSS_HALF_PX, y + CROSS_HALF_PX);
      context.moveTo(x + CROSS_HALF_PX, y - CROSS_HALF_PX);
      context.lineTo(x - CROSS_HALF_PX, y + CROSS_HALF_PX);
      context.stroke();
      return;
    case "founding":
      fillDot(context, x, y, look.colour);
      return;
    case "joined":
      context.fillStyle = BACKGROUND_COLOUR;
      context.strokeStyle = look.colour;
      context.lineWidth = RING_WIDTH_PX;
      context.beginPath();
      context.arc(x, y, DOT_RADIUS_PX - RING_WIDTH_PX / 2, 0, 2 * Math.PI);
      context.fill();
      context.stroke();
      context.fillStyle = look.colour;
      context.fillText(
        `+${formatMetres(look.joinDistanceM)} m`,
        x + LABEL_OFFSET_X_PX,
        y,
      );
      return;
  }
}

function fillDot(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  colour: string,
): void {
  context.fillStyle = colour;
  context.beginPath();
  context.arc(x, y, DOT_RADIUS_PX, 0, 2 * Math.PI);
  context.fill();
}

/** A bar in the bottom-left corner whose length is a round number of metres at the current scale. */
function drawScaleBar(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
): void {
  const targetM = SCALE_BAR_TARGET_PX * viewport.metresPerPx;
  const power = 10 ** Math.floor(Math.log10(targetM));
  const step = [5, 2, 1].find((s) => s * power <= targetM) ?? 1;
  const barM = step * power;
  const barPx = barM / viewport.metresPerPx;
  const left = SCALE_BAR_MARGIN_PX;
  const baseline = viewport.heightPx - SCALE_BAR_MARGIN_PX;

  context.strokeStyle = TEXT_COLOUR;
  context.lineWidth = SCALE_BAR_LINE_PX;
  context.beginPath();
  context.moveTo(left, baseline - SCALE_BAR_TICK_PX);
  context.lineTo(left, baseline);
  context.lineTo(left + barPx, baseline);
  context.lineTo(left + barPx, baseline - SCALE_BAR_TICK_PX);
  context.stroke();

  context.fillStyle = TEXT_COLOUR;
  context.font = LABEL_FONT;
  context.textBaseline = "bottom";
  const text =
    barM >= 1000
      ? `${formatMetres(barM / 1000)} km`
      : `${formatMetres(barM)} m`;
  context.fillText(text, left, baseline - SCALE_BAR_TEXT_GAP_PX);
  context.textBaseline = "middle";
}
