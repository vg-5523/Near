/**
 * Where the conversation's list stands, and what follows from it: at the
 * newest line, which the list follows, or reading older lines, with how many
 * messages arrived below the newest row the reader has seen.
 *
 * The list tells the page where it stands (`ListView`): at its end, or not,
 * with the key of the last row in view. `nextListPlace` turns that into the
 * place the page holds. Leaving the end, the newest row seen is the newest
 * settled row there is; reading on down, it moves to the newest settled row
 * at or above the last row in view, and never back up. A settled row keeps its
 * place in the conversation: a delivered message or a marker line. The
 * reader's own line not yet delivered is not one, since its delivered copy
 * takes the newest place and the line goes; nor is a silence or a not-heard
 * stretch, keyed by the line after it.
 *
 * The count below (`newBelowOf`) is the delivered messages of others after
 * the newest row seen. A row seen that is no longer among the rows was cut
 * from the front of the log, so every row now is below it. A marker line is
 * not a message and is not counted; the reader's own message is not new to
 * them.
 *
 * The page sends the list to the newest itself (`ListHold.pulls`) when the
 * reader asks for the newest, and when a new conversation begins: a change of
 * room that is not a merge (`continuesConversation`), whose log starts again.
 * A merge keeps the conversation, and the place in it. A line the reader
 * writes takes the list to the newest wherever it stands (`isNewSend`): a
 * person who sends expects to see what they sent.
 *
 * Owns: the place's rule, the count below and when the list goes to the
 * newest.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { TranscriptRow } from "./transcriptRows";

/** Where the conversation's list stands: at the newest line, following it, or reading older lines. */
export type ListPlace =
  | { readonly kind: "newest" }
  | {
      readonly kind: "older";
      /** The key of the last row in view. */
      readonly lastKeyInView: string;
      /** The key of the newest settled row the reader has seen; `null` when none was, and every row is below it. */
      readonly lastSeenKey: string | null;
    };

/** The place at the newest. */
export const AT_NEWEST: ListPlace = { kind: "newest" };

/** What the list tells of where it stands: at its end, or away from it with this row last in view. */
export type ListView =
  | { readonly isAtEnd: true }
  | { readonly isAtEnd: false; readonly lastKeyInView: string };

/** Where the list stands as the page holds it: the place, and how many times the page has sent the list to the newest itself. */
export interface ListHold {
  readonly place: ListPlace;
  /** Grows by one each time the page sends the list to the newest; the list goes there whenever it grows. */
  readonly pulls: number;
}

/** The hold before the list has said anything: at the newest, never sent there. */
export const FIRST_HOLD: ListHold = { place: AT_NEWEST, pulls: 0 };

/** Whether `row` keeps its place in the conversation: a delivered message or a marker line. */
function isSettled(row: TranscriptRow): boolean {
  return (
    (row.kind === "message" && row.state === null) || row.kind === "marker"
  );
}

/** The index of the row keyed `key` in `rows`; -1 with no such row, and for `null`. */
function indexOfKey(
  rows: readonly TranscriptRow[],
  key: string | null,
): number {
  return key === null ? -1 : rows.findIndex((row) => row.key === key);
}

/** The key of the newest settled row at or above index `upTo`; `null` when there is none. */
function settledAtOrAbove(
  rows: readonly TranscriptRow[],
  upTo: number,
): string | null {
  for (let i = Math.min(upTo, rows.length - 1); i >= 0; i -= 1) {
    const row = rows[i];
    if (row !== undefined && isSettled(row)) {
      return row.key;
    }
  }
  return null;
}

/**
 * The place after the list tells `view`, among `rows`: at the newest at its
 * end; reading older away from it, the newest row seen being the newest
 * settled row when the list left the end, and the newest settled row at or
 * above the last row in view once the reader has read down past it. Returns
 * `place` itself when nothing of it changed.
 */
export function nextListPlace(
  place: ListPlace,
  view: ListView,
  rows: readonly TranscriptRow[],
): ListPlace {
  if (view.isAtEnd) {
    return AT_NEWEST;
  }
  const { lastKeyInView } = view;
  if (place.kind === "newest") {
    return {
      kind: "older",
      lastKeyInView,
      lastSeenKey: settledAtOrAbove(rows, rows.length - 1),
    };
  }
  const inView = indexOfKey(rows, lastKeyInView);
  const lastSeenKey =
    inView > indexOfKey(rows, place.lastSeenKey)
      ? settledAtOrAbove(rows, inView)
      : place.lastSeenKey;
  if (
    lastKeyInView === place.lastKeyInView &&
    lastSeenKey === place.lastSeenKey
  ) {
    return place;
  }
  return { kind: "older", lastKeyInView, lastSeenKey };
}

/**
 * How many messages of others were delivered below the newest row the reader
 * has seen, in `rows`. Returns `null` at the newest, and when none was.
 */
export function newBelowOf(
  rows: readonly TranscriptRow[],
  place: ListPlace,
): number | null {
  if (place.kind === "newest") {
    return null;
  }
  const from = indexOfKey(rows, place.lastSeenKey) + 1;
  let count = 0;
  for (let i = from; i < rows.length; i += 1) {
    const row = rows[i];
    // Every line not yet delivered is the reader's own.
    if (row?.kind === "message" && !row.isOwn) {
      count += 1;
    }
  }
  return count > 0 ? count : null;
}

/**
 * Whether the last of `rows` is a line the reader has just written: their
 * own, not yet delivered, and not the last row before, keyed `lastKeyBefore`.
 */
export function isNewSend(
  lastKeyBefore: string | null,
  rows: readonly TranscriptRow[],
): boolean {
  const last = rows.at(-1);
  // A row's state stands only on the reader's own line not yet delivered.
  return (
    last?.kind === "message" &&
    last.state !== null &&
    last.key !== lastKeyBefore
  );
}

/**
 * Whether a change of the reader's room from `fromRoomId` to `toRoomId`
 * keeps the conversation: the same room, or a merge out of the room left,
 * which `mergedFrom`, the new room state's, names. No room on either side
 * ends the conversation.
 */
export function continuesConversation(
  fromRoomId: string | null,
  toRoomId: string | null,
  mergedFrom: readonly string[],
): boolean {
  if (fromRoomId === null || toRoomId === null) {
    return fromRoomId === toRoomId;
  }
  return fromRoomId === toRoomId || mergedFrom.includes(fromRoomId);
}

/** `hold` sent to the newest by the page: at the newest, with one pull more. */
export function pulledToNewest(hold: ListHold): ListHold {
  return { place: AT_NEWEST, pulls: hold.pulls + 1 };
}
