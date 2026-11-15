/**
 * The number a member's figure is drawn from, as the phone works it out.
 *
 * The server does not send one, so the phone hashes what it already holds:
 * the room id, a bar, and the member key. Every phone in a room so draws the
 * same figure for the same member, and a member's figure is new in each room.
 * The room id is the reader's room now, for every line, never a line's own
 * room id: after a merge a carried line has the old room's id, and hashing it
 * would give one member two figures in one conversation.
 *
 * Two members can be dealt the same number; nothing here prevents it.
 *
 * Owns: the hash and the count of a figure's forms.
 */

import { FIGURE_COLOURS, FIGURE_MASKS, FIGURE_SERIES } from "./figure";

/**
 * How many looks a figure has: every mask in both series, in every colour.
 * The masks and series repeat every `FIGURE_MASKS.length * FIGURE_SERIES` and
 * the colour every `FIGURE_COLOURS`, and the two share no factor, so each
 * number below this is a different look.
 */
export const FIGURE_FORMS =
  FIGURE_MASKS.length * FIGURE_SERIES * FIGURE_COLOURS;

/** The FNV-1a offset basis, 32 bits. */
const FNV_OFFSET = 2166136261;

/** The FNV-1a prime, 32 bits. */
const FNV_PRIME = 16777619;

/** The 32-bit FNV-1a hash of `text`'s UTF-16 code units, read as unsigned. */
export function fnv1a32(text: string): number {
  let hash = FNV_OFFSET;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME);
  }
  return hash >>> 0;
}

/** The number the figure of the member `memberKey` is drawn from in the room `roomId`, the reader's room now. */
export function memberCue(roomId: string, memberKey: string): number {
  return fnv1a32(roomId + "|" + memberKey) % FIGURE_FORMS;
}
