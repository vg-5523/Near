/**
 * The side panel's written account of the last calculation: counts, how long it
 * took, the refusal when there was one, and each group with its formation distance
 * and its joiners' join distances.
 *
 * Owns: the panel's text.
 */

import { formatMetres, groupColour, type Outcome } from "./scene.ts";

/** The panel elements the summary writes into. */
export interface SummaryElements {
  readonly status: HTMLElement;
  readonly refusal: HTMLElement;
  readonly groups: HTMLElement;
}

/** How long the last calculation and drawing took, in milliseconds. */
export interface Timings {
  readonly calculationMs: number;
  readonly drawingMs: number;
}

/** Rewrites the panel for `outcome`, which was calculated over `dotCount` users. */
export function writeSummary(
  elements: SummaryElements,
  dotCount: number,
  outcome: Outcome,
  timings: Timings,
): void {
  const timing = `calculation ${timings.calculationMs.toFixed(1)} ms, drawing ${timings.drawingMs.toFixed(1)} ms`;
  if (outcome.kind === "refused") {
    elements.refusal.hidden = false;
    elements.refusal.textContent = `The calculation refused to run: ${outcome.reason} Every dot is grey until the value is fixed.`;
    elements.status.textContent = `${count(dotCount, "user", "users")}, not grouped.`;
    elements.groups.replaceChildren();
    return;
  }
  elements.refusal.hidden = true;
  elements.refusal.textContent = "";

  const { groups, unplacedUserIds } = outcome.result;
  elements.status.textContent = `${count(dotCount, "user", "users")}, ${count(groups.length, "group", "groups")}, ${String(unplacedUserIds.length)} unplaced. Last run: ${timing}.`;

  const items = groups.map((group, index) => {
    const item = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    swatch.style.background = groupColour(index);
    const joiners = group.members.filter((m) => m.joinDistanceM !== null);
    const founders = group.members.length - joiners.length;
    const head = document.createElement("span");
    head.textContent = `Formed at ${formatMetres(group.formationDistanceM)} m. ${String(group.members.length)} members: ${String(founders)} founding, ${String(joiners.length)} joined.`;
    item.append(swatch, head);
    if (joiners.length > 0) {
      const detail = document.createElement("div");
      detail.className = "joiners";
      detail.textContent = joiners
        .map(
          (m) =>
            `${m.userId} joined at ${formatMetres(m.joinDistanceM ?? 0)} m`,
        )
        .join(", ");
      item.append(detail);
    }
    return item;
  });
  if (unplacedUserIds.length > 0) {
    const item = document.createElement("li");
    item.className = "unplaced";
    item.textContent = `Unplaced: ${unplacedUserIds.join(", ")}`;
    items.push(item);
  }
  elements.groups.replaceChildren(...items);
}

function count(n: number, one: string, many: string): string {
  return `${String(n)} ${n === 1 ? one : many}`;
}
