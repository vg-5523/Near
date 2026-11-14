/**
 * The sandbox page's entry: shows that `@proximity/shared` loads in the browser by
 * printing one distance it measures.
 */

import { distanceM, positionAt, type Position } from "@proximity/shared";

const origin: Position = { lat: 0, lng: 0 };
const placed = positionAt(origin, 220, 90);

const output = document.getElementById("distance");
if (output !== null) {
  output.textContent = `Distance from shared: ${distanceM(origin, placed).toFixed(3)} m`;
}
