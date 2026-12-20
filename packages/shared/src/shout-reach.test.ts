import { describe, expect, it } from "vitest";
import { positionAt } from "./position.ts";
import { cellCentre } from "./reach.ts";
import { isInShoutReach } from "./shout-reach.ts";

const REACH = { radiusM: 1_000, cellM: 50 };
const HERE = cellCentre({ lat: 48.8566, lng: 2.3522 }, REACH.cellM);

describe("isInShoutReach", () => {
  it("is heard inside the radius and not past it, the same both ways", () => {
    const near = positionAt(HERE, 900, 40);
    const far = positionAt(HERE, 1_100, 40);
    expect(isInShoutReach(HERE, HERE, REACH)).toBe(true);
    expect(isInShoutReach(HERE, near, REACH)).toBe(true);
    expect(isInShoutReach(near, HERE, REACH)).toBe(true);
    expect(isInShoutReach(HERE, far, REACH)).toBe(false);
    expect(isInShoutReach(far, HERE, REACH)).toBe(false);
  });

  it("answers the same wherever in their squares both stand", () => {
    for (let distance = 900; distance <= 1_100; distance += 10) {
      const there = cellCentre(positionAt(HERE, distance, 90), REACH.cellM);
      const answer = isInShoutReach(HERE, there, REACH);
      for (const bearing of [45, 225]) {
        expect(
          isInShoutReach(
            positionAt(HERE, 20, bearing),
            positionAt(there, 20, bearing + 180),
            REACH,
          ),
        ).toBe(answer);
      }
    }
  });
});
