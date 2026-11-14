/**
 * Which of a checkout's recorded processes may still be running, for the tools
 * that must not act under a running server: setup and the land script.
 */

import { processState, queryCreationTimes, readRecords } from "./processes.ts";

/**
 * Describes each recorded process that is alive or whose state is unknown;
 * empty when none is.
 *
 * @throws ToolError when the records cannot be read, or on a system that is
 * not Windows while there are records.
 */
export function liveRecords(root: string): string[] {
  const records = readRecords(root);
  if (records.length === 0) {
    return [];
  }
  const times = queryCreationTimes(records.map(({ pid }) => pid));
  return records
    .map((record) => ({ record, state: processState(record, times) }))
    .filter(({ state }) => state === "alive" || state === "unknown")
    .map(
      ({ record, state }) =>
        `${record.service} (pid ${String(record.pid)}, ${state})`,
    );
}
