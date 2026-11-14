/**
 * The one order of user ids that spec 001 means by "by id": character by character,
 * ascending, as the plain `<` compares strings, so `"10"` comes before `"9"`.
 */

/** Compares two user ids in spec 001's order. Never locale-aware. */
export function compareUserIds(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  return a > b ? 1 : 0;
}

/** Compares two things that carry a `userId`, by that id, for `Array.prototype.sort`. */
export function byId(
  a: { readonly userId: string },
  b: { readonly userId: string },
): number {
  return compareUserIds(a.userId, b.userId);
}
