/**
 * Measures how long one room calculation takes with 200 users in one crowd:
 * `node scripts/room-step.probe.ts`.
 *
 * The crowd is spec 001's case 1: 200 users in a line, 40 m apart. It times
 * the calculation that forms their room, then one where every user has just
 * reported again and nothing changes, then one that splits the crowd in two
 * and holds all 200: each half shares exactly half of the room, so neither
 * claims it. Each is run many times and the median is printed.
 */

import {
  STARTING_ROOM_SETTINGS,
  advanceRooms,
  initialRoomState,
  positionAt,
  type Position,
  type RoomReport,
  type RoomStepState,
} from "../packages/shared/src/index.ts";

const USERS = 200;
const RUNS = 50;
const START_MS = 1_000_000;
const ORIGIN: Position = { lat: 48.8566, lng: 2.3522 };

function reportsAt(
  positions: readonly Position[],
  atMs: number,
  base: number,
): RoomReport[] {
  return positions.map((position, i) => ({
    userId: `user-${String(i).padStart(3, "0")}`,
    position,
    receivedAtMs: atMs,
    sequence: base + i,
  }));
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? Number.NaN;
}

function time(
  label: string,
  state: RoomStepState,
  reports: RoomReport[],
  nowMs: number,
): RoomStepState {
  const durations: number[] = [];
  let result = advanceRooms(state, {
    nowMs,
    serverStartMs: START_MS,
    evenSplitSeed: 0,
    reports,
    settings: STARTING_ROOM_SETTINGS,
  });
  for (let run = 0; run < RUNS; run++) {
    const started = performance.now();
    result = advanceRooms(state, {
      nowMs,
      serverStartMs: START_MS,
      evenSplitSeed: 0,
      reports,
      settings: STARTING_ROOM_SETTINGS,
    });
    durations.push(performance.now() - started);
  }
  console.log(
    `${label}: median ${median(durations).toFixed(2)} ms, max ${Math.max(...durations).toFixed(2)} ms over ${String(RUNS)} runs; rooms ${String(result.state.rooms.length)}, holds ${String(result.state.holds.size)}, changes ${String(result.changes.length)}`,
  );
  return result.state;
}

const line = Array.from({ length: USERS }, (_, i) =>
  positionAt(ORIGIN, 40 * i, 90),
);
const formed = time(
  "forming one room of 200",
  initialRoomState(),
  reportsAt(line, START_MS, 0),
  START_MS + 4_000,
);
const same = time(
  "200 report again, nothing changes",
  formed,
  reportsAt(line, START_MS + 30_000, 1_000),
  START_MS + 34_000,
);
const split = line.map((position, i) =>
  i < USERS / 2 ? position : positionAt(position, 5_000, 0),
);
time(
  "the crowd splits in half, all 200 held",
  same,
  reportsAt(split, START_MS + 60_000, 2_000),
  START_MS + 64_000,
);
