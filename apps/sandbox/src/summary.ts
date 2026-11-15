/**
 * The side panel's written account of the last calculation: counts, how long it
 * took, the refusal when there was one, each group with its room number, its width,
 * its formation distance and its joiners' join distances, the unplaced users apart
 * from the groups, and who is out for width.
 *
 * Owns: the panel's text.
 * Delegates: group colours and the reading of a group's members, to `group-look.ts`.
 */

import { farthestPair } from "@proximity/shared";
import {
  formatMetres,
  foundingMemberCount,
  groupColour,
  joinersOf,
  lowestFoundingMemberId,
} from "./group-look.ts";
import { dotsOf, roomLabel, type Dot, type Outcome } from "./scene.ts";

/** The panel elements the summary writes into. */
export interface SummaryElements {
  readonly status: HTMLElement;
  readonly refusal: HTMLElement;
  readonly groups: HTMLElement;
  readonly unplaced: HTMLElement;
}

/** How long the last calculation and drawing took, in milliseconds. */
export interface Timings {
  readonly calculationMs: number;
  readonly drawingMs: number;
}

function count(n: number, one: string, many: string): string {
  return `${String(n)} ${n === 1 ? one : many}`;
}

/**
 * Rewrites the panel to say the page could not show the last result, with
 * `reason`, where a refusal is written, and clears the rest of the account.
 */
export function writeFailure(
  elements: SummaryElements,
  dotCount: number,
  reason: string,
): void {
  elements.refusal.hidden = false;
  elements.refusal.textContent = `The page could not show the calculation's result: ${reason} The ground is blank until the next change.`;
  elements.status.textContent = `${count(dotCount, "user", "users")}, not shown.`;
  elements.groups.replaceChildren();
  elements.unplaced.textContent = "";
}

/** Rewrites the panel for `outcome`, which was calculated over `dots`. */
export function writeSummary(
  elements: SummaryElements,
  dots: readonly Dot[],
  outcome: Outcome,
  timings: Timings,
): void {
  const dotCount = dots.length;
  if (outcome.kind === "refused") {
    elements.refusal.hidden = false;
    elements.refusal.textContent = `The calculation refused to run: ${outcome.reason} Every dot is grey until the value is fixed.`;
    elements.status.textContent = `${count(dotCount, "user", "users")}, not grouped.`;
    elements.groups.replaceChildren();
    elements.unplaced.textContent = "";
    return;
  }
  elements.refusal.hidden = true;
  elements.refusal.textContent = "";

  const { groups, unplacedUserIds } = outcome.result;
  const timing = `calculation ${timings.calculationMs.toFixed(1)} ms, drawing ${timings.drawingMs.toFixed(1)} ms`;
  elements.status.textContent = `${count(dotCount, "user", "users")}, ${count(groups.length, "group", "groups")}, ${String(unplacedUserIds.length)} unplaced. Last run: ${timing}.`;

  const items = groups.map((group, place) => {
    const item = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    swatch.style.background = groupColour(lowestFoundingMemberId(group));
    const joiners = joinersOf(group);
    const head = document.createElement("span");
    const widthM =
      farthestPair(
        dotsOf(
          dots,
          group.members.map((member) => member.userId),
        ),
      )?.widthM ?? null;
    const room = roomLabel(outcome.groupNumbers[place] ?? 0, widthM);
    head.textContent = `${room}, formed at ${formatMetres(group.formationDistanceM)} m. ${String(group.members.length)} members: ${String(foundingMemberCount(group))} founding, ${String(joiners.length)} joined.`;
    item.append(swatch, head);
    if (joiners.length > 0) {
      const detail = document.createElement("div");
      detail.className = "joiners";
      detail.textContent = joiners
        .map(
          (joiner) =>
            `${joiner.userId} joined at ${formatMetres(joiner.joinDistanceM)} m`,
        )
        .join(", ");
      item.append(detail);
    }
    return item;
  });
  elements.groups.replaceChildren(...items);
  const { outForWidthUserIds } = outcome.result;
  elements.unplaced.textContent = [
    unplacedUserIds.length > 0 ? `Unplaced: ${unplacedUserIds.join(", ")}` : "",
    outForWidthUserIds.length > 0
      ? `Out for width: ${outForWidthUserIds.join(", ")}`
      : "",
  ]
    .filter((text) => text !== "")
    .join(". ");
}
