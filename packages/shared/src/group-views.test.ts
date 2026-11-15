/**
 * Tests of what the sandbox draws off a result: a group's farthest pair, and
 * the pairs within the link distance whom no group holds together.
 */

import { describe, expect, it } from "vitest";
import type { EligibleUser } from "./eligibility.ts";
import { farthestPair, partedPairs } from "./group-views.ts";
import type { GroupsResult } from "./groups.ts";
import { distanceM, positionAt, type Position } from "./position.ts";

const ORIGIN: Position = { lat: 0, lng: 0 };

function at(userId: string, m: number): EligibleUser {
  return { userId, position: positionAt(ORIGIN, m, 90) };
}

const founding = (userId: string) => ({
  userId,
  isFoundingMember: true,
  joinDistanceM: null,
});

describe("group views", () => {
  it("gives the two users farthest apart, by id, and how far", () => {
    const users = [at("c", 300), at("b", 0), at("a", 120)];
    expect(farthestPair(users)).toStrictEqual({
      userIdA: "b",
      userIdB: "c",
      widthM: distanceM(
        users[1]?.position ?? ORIGIN,
        users[0]?.position ?? ORIGIN,
      ),
    });
    expect(farthestPair([at("a", 0)])).toBeNull();
    expect(farthestPair([])).toBeNull();
  });

  it("lists the pairs within the link distance that share no group", () => {
    const users = [at("a", 0), at("b", 40), at("c", 80), at("d", 500)];
    const result: GroupsResult = {
      groups: [
        { formationDistanceM: 50, members: [founding("a"), founding("b")] },
      ],
      unplacedUserIds: ["c", "d"],
      outForWidthUserIds: [],
    };
    expect(partedPairs(users, result, 50)).toStrictEqual([["b", "c"]]);
    expect(partedPairs([...users].reverse(), result, 50)).toStrictEqual([
      ["b", "c"],
    ]);
  });
});
