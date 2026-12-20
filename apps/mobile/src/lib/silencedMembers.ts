/**
 * What a reader is not shown once they have silenced somebody
 * (`docs/specs/010-silence-a-person.md`): every line of the conversation that
 * the silenced member wrote, said, asked or shouted, and their polls. The log
 * keeps it all, so it comes back when the reader hears them again.
 *
 * "Silence" here is a person's; the gap in a conversation is the rows'
 * (`transcriptRows.ts`).
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 *
 * Owns: whose each line is.
 */

import type { ClosedPoll, PollsState } from "@proximity/shared/protocol";
import type { LogEntry } from "./messageLog";

/** Nobody silenced. */
export const NOBODY_SILENCED: ReadonlySet<string> = new Set();

/** The member key of whoever a line is by; `null` for a merge, a shout told with no name, and the reader's own line not yet delivered. */
export function writerOf(entry: LogEntry): string | null {
  switch (entry.kind) {
    case "delivered":
      return entry.message.memberKey;
    case "voice":
      return entry.memo.memberKey;
    case "marker":
      switch (entry.marker.code) {
        case "pollOpened":
          return entry.marker.creator;
        case "shout":
          return entry.marker.from?.memberKey ?? null;
        case "light":
          return entry.marker.from.memberKey;
        case "joinedOlder":
        case "roomJoined":
        case "waves":
          return null;
      }
      break;
    case "pending":
    case "sent":
    case "notDelivered":
    case "refused":
      return null;
  }
}

/** `entries` without the lines by anyone in `silenced`; `entries` itself when there is none. */
export function entriesHeard(
  entries: readonly LogEntry[],
  silenced: ReadonlySet<string>,
): readonly LogEntry[] {
  if (silenced.size === 0) {
    return entries;
  }
  const heard = entries.flatMap((entry) => entryHeard(entry, silenced) ?? []);
  return heard.length === entries.length &&
    heard.every((entry, i) => entry === entries[i])
    ? entries
    : heard;
}

/** `entry` as it is heard: `null` when it is by anyone in `silenced`, and a line of waves without theirs. */
function entryHeard(
  entry: LogEntry,
  silenced: ReadonlySet<string>,
): LogEntry | null {
  if (entry.kind !== "marker" || entry.marker.code !== "waves") {
    return silenced.has(writerOf(entry) ?? "") ? null : entry;
  }
  const all = entry.marker.wavers;
  const wavers = all.filter(({ memberKey }) => !silenced.has(memberKey));
  return wavers.length === all.length
    ? entry
    : wavers.length === 0
      ? null
      : { ...entry, marker: { code: "waves", wavers } };
}

/** The room's open polls without those asked by anyone in `silenced`; `state` itself when there is none. */
export function pollsHeard(
  state: PollsState | null,
  silenced: ReadonlySet<string>,
): PollsState | null {
  if (
    state === null ||
    !state.polls.some(({ creator }) => silenced.has(creator))
  ) {
    return state;
  }
  return {
    ...state,
    polls: state.polls.filter(({ creator }) => !silenced.has(creator)),
  };
}

/** The final counts told, without those of polls asked by anyone in `silenced`; `closings` itself when there is none. */
export function closingsHeard(
  closings: readonly ClosedPoll[],
  silenced: ReadonlySet<string>,
): readonly ClosedPoll[] {
  return closings.some(({ creator }) => silenced.has(creator))
    ? closings.filter(({ creator }) => !silenced.has(creator))
    : closings;
}
