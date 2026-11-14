/**
 * Draws the ground: every user's dot coloured by the group the calculation put them
 * in, each group's formation distance, each joiner's join distance, and a scale bar.
 *
 * It draws only what the calculation returned. A founding member is a filled dot,
 * a member who joined is a ring with its join distance beside it, and an unplaced
 * user is a grey cross. When the calculation refused its parameters, every dot is
 * drawn plain grey.
 *
 * Owns: how the ground looks.
 */

import type { GroupsResult, Member, Position } from "@proximity/shared";
import { toCanvas, type Viewport } from "./viewport.ts";

/** A user the person placed on the page. */
export interface Dot {
  readonly userId: string;
  readonly position: Position;
}

/** What the last run of the calculation gave: its result, or the reason it refused. */
export type Outcome =
  | { readonly kind: "grouped"; readonly result: GroupsResult }
  | { readonly kind: "refused"; readonly reason: string };

const DOT_RADIUS_PX = 6;
const RING_WIDTH_PX = 2.5;
const CROSS_HALF_PX = 5;
const GOLDEN_ANGLE_DEG = 137.508;
const UNPLACED_COLOUR = "#888888";
const REFUSED_COLOUR = "#aaaaaa";
const BACKGROUND_COLOUR = "#ffffff";
const TEXT_COLOUR = "#333333";
const SCALE_BAR_TARGET_PX = 140;
const LABEL_FONT = "12px system-ui, sans-serif";
const GROUP_LABEL_FONT = "bold 12px system-ui, sans-serif";

/** The colour of the group at `index` in the result's order. Neighbouring indices get distant hues. */
export function groupColour(index: number): string {
  const hue = (index * GOLDEN_ANGLE_DEG) % 360;
  return `hsl(${hue.toFixed(1)} 75% 40%)`;
}

/** A distance in metres as the page writes it: whole metres as they are, others to two decimals. */
export function formatMetres(m: number): string {
  return Number.isInteger(m) ? String(m) : m.toFixed(2);
}

interface Placement {
  readonly colour: string;
  readonly member: Member;
}

/** Draws the whole scene on `context`, whose transform maps CSS pixels to device pixels. */
export function drawScene(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  dots: readonly Dot[],
  outcome: Outcome,
  isShowingIds: boolean,
): void {
  context.fillStyle = BACKGROUND_COLOUR;
  context.fillRect(0, 0, viewport.widthPx, viewport.heightPx);

  const placements = new Map<string, Placement>();
  const labelled = new Map<string, { colour: string; text: string }>();
  if (outcome.kind === "grouped") {
    outcome.result.groups.forEach((group, index) => {
      const colour = groupColour(index);
      for (const member of group.members) {
        placements.set(member.userId, { colour, member });
      }
      const firstFounder = group.members.find((m) => m.isFoundingMember);
      if (firstFounder !== undefined) {
        labelled.set(firstFounder.userId, {
          colour,
          text: `formed at ${formatMetres(group.formationDistanceM)} m`,
        });
      }
    });
  }

  context.font = LABEL_FONT;
  context.textBaseline = "middle";
  for (const dot of dots) {
    const at = toCanvas(viewport, dot.position);
    if (outcome.kind === "refused") {
      fillDot(context, at.x, at.y, REFUSED_COLOUR);
    } else {
      drawUser(context, at.x, at.y, placements.get(dot.userId));
    }
    if (isShowingIds) {
      context.fillStyle = TEXT_COLOUR;
      context.fillText(dot.userId, at.x + DOT_RADIUS_PX + 3, at.y + 12);
    }
  }

  context.font = GROUP_LABEL_FONT;
  for (const dot of dots) {
    const label = labelled.get(dot.userId);
    if (label !== undefined) {
      const at = toCanvas(viewport, dot.position);
      context.fillStyle = label.colour;
      context.fillText(label.text, at.x + DOT_RADIUS_PX + 3, at.y - 12);
    }
  }

  drawScaleBar(context, viewport);
}

function drawUser(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  placement: Placement | undefined,
): void {
  if (placement === undefined) {
    context.strokeStyle = UNPLACED_COLOUR;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x - CROSS_HALF_PX, y - CROSS_HALF_PX);
    context.lineTo(x + CROSS_HALF_PX, y + CROSS_HALF_PX);
    context.moveTo(x + CROSS_HALF_PX, y - CROSS_HALF_PX);
    context.lineTo(x - CROSS_HALF_PX, y + CROSS_HALF_PX);
    context.stroke();
    return;
  }
  const { colour, member } = placement;
  if (member.isFoundingMember || member.joinDistanceM === null) {
    fillDot(context, x, y, colour);
    return;
  }
  context.fillStyle = BACKGROUND_COLOUR;
  context.strokeStyle = colour;
  context.lineWidth = RING_WIDTH_PX;
  context.beginPath();
  context.arc(x, y, DOT_RADIUS_PX - RING_WIDTH_PX / 2, 0, 2 * Math.PI);
  context.fill();
  context.stroke();
  context.fillStyle = colour;
  context.fillText(
    `+${formatMetres(member.joinDistanceM)} m`,
    x + DOT_RADIUS_PX + 3,
    y,
  );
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
  const left = 16;
  const baseline = viewport.heightPx - 16;

  context.strokeStyle = TEXT_COLOUR;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(left, baseline - 6);
  context.lineTo(left, baseline);
  context.lineTo(left + barPx, baseline);
  context.lineTo(left + barPx, baseline - 6);
  context.stroke();

  context.fillStyle = TEXT_COLOUR;
  context.font = LABEL_FONT;
  context.textBaseline = "bottom";
  const text =
    barM >= 1000
      ? `${formatMetres(barM / 1000)} km`
      : `${formatMetres(barM)} m`;
  context.fillText(text, left, baseline - 8);
  context.textBaseline = "middle";
}
