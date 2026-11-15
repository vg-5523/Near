/**
 * Which half keeps a room that parts into two exact halves (spec 002 rule 6c).
 *
 * The room's keeper is the counted member with the lowest score, a 32-bit
 * hash of the seed, the room's id and the member's user id; equal scores go to
 * the lower user id. The half that holds the keeper keeps the room. The
 * keeper reads no time, so it is the same at every calculation of a hold while
 * the counted members are, and it does not depend on the order of groups, on
 * who reported first or on member keys. The seed is the server's secret, and
 * each score also mixes in a user id only its owner knows, so no member can
 * choose the result.
 *
 * Pure: the seed is handed in; nothing here draws at random.
 */

import { compareUserIds } from "./user-order.ts";

/** A 32-bit FNV-1a hash of `text`'s UTF-16 units, then MurmurHash3's finaliser, so that nearby inputs spread over the whole range. */
function hash32(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/** A member's score in one room under one seed: lower keeps. */
export function evenSplitScore(
  seed: number,
  roomId: string,
  userId: string,
): number {
  // NUL separates the parts: no room id or user id the server accepts holds one.
  return hash32(`${String(seed)}\u0000${roomId}\u0000${userId}`);
}

/**
 * The counted member whose half keeps a room parted into two exact halves.
 * Returns `null` when `countedIds` is empty.
 */
export function evenSplitKeeper(
  seed: number,
  roomId: string,
  countedIds: readonly string[],
): string | null {
  let keeper: string | null = null;
  let keeperScore = 0;
  for (const userId of countedIds) {
    const score = evenSplitScore(seed, roomId, userId);
    if (
      keeper === null ||
      score < keeperScore ||
      (score === keeperScore && compareUserIds(userId, keeper) < 0)
    ) {
      keeper = userId;
      keeperScore = score;
    }
  }
  return keeper;
}
