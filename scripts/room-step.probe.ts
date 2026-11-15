/**
 * Measures how long the room calculation takes: `node scripts/room-step.probe.ts`.
 *
 * First the whole step, `advanceRooms`, over 200 users in a lattice 570 m
 * across: the calculation that forms their room, one where every user has just
 * reported again and nothing changes, and one that moves half of them 5 km
 * away, which puts all 200 under a hold. Then calculation 2 alone, through
 * `formGroupsCounted`, over the layouts whose cost the room width limit
 * changes, at 2,000 users unless named: one crowd 850 m across, cold and as
 * one room; 1,000 in one spot with a tail to 1.2 km, cold and as one room; a
 * field 1.5 km across, cold and with the rooms its cold result makes; one
 * room whose side with the open apps stands 1,050 m from the rest, so that the
 * second pass of who stays runs; and everyone alone, each more than 1 km from
 * the next, but for one pair 950 m apart, at 2,000, 3,000 and 3,001 users,
 * and the same on a grid whose northern rows close to within 1 km.
 * For each it prints the median time, the distances measured and the distances
 * asked of the table. Last, the time of one `distanceM` and of one read of the
 * table, each over many calls.
 *
 * The counts are what to compare with an estimate of the cost: this machine is
 * shared, so a time is not steady from one run to the next.
 */

import {
  STARTING_GROUP_PARAMETERS,
  STARTING_ROOM_SETTINGS,
  advanceRooms,
  distanceM,
  formGroupsCounted,
  initialRoomState,
  positionAt,
  type EligibleUser,
  type GroupsResult,
  type Position,
  type RoomReport,
  type RoomStepState,
  type RoomsNow,
} from "../packages/shared/src/index.ts";
import {
  distanceBetweenUsers,
  pairDistances,
} from "../packages/shared/src/pair-distances.ts";

const STEP_RUNS = 50;
const START_MS = 1_000_000;
const ORIGIN: Position = { lat: 48.8566, lng: 2.3522 };

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? Number.NaN;
}

/** `m` metres east and `n` metres north of `from`. */
function at(from: Position, m: number, n: number): Position {
  return positionAt(positionAt(from, m, 90), n, 0);
}

// The whole step, over a lattice of 200.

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

function timeStep(
  label: string,
  state: RoomStepState,
  reports: RoomReport[],
  nowMs: number,
): RoomStepState {
  const input = {
    nowMs,
    serverStartMs: START_MS,
    evenSplitSeed: 0,
    reports,
    settings: STARTING_ROOM_SETTINGS,
  };
  let result = advanceRooms(state, input);
  const durations: number[] = [];
  for (let run = 0; run < STEP_RUNS; run++) {
    const started = performance.now();
    result = advanceRooms(state, input);
    durations.push(performance.now() - started);
  }
  console.log(
    `${label}: median ${median(durations).toFixed(2)} ms, max ${Math.max(...durations).toFixed(2)} ms over ${String(STEP_RUNS)} runs; rooms ${String(result.state.rooms.length)}, holds ${String(result.state.holds.size)}, changes ${String(result.changes.length)}`,
  );
  return result.state;
}

const lattice = Array.from({ length: 200 }, (_, i) =>
  at(ORIGIN, 30 * (i % 20), 30 * Math.floor(i / 20)),
);
const formed = timeStep(
  "step: forming one room of 200",
  initialRoomState(),
  reportsAt(lattice, START_MS, 0),
  START_MS + 4_000,
);
const same = timeStep(
  "step: 200 report again, nothing changes",
  formed,
  reportsAt(lattice, START_MS + 30_000, 1_000),
  START_MS + 34_000,
);
timeStep(
  "step: half walk 5 km away, all 200 held",
  same,
  reportsAt(
    lattice.map((position, i) =>
      i < 100 ? position : positionAt(position, 5_000, 0),
    ),
    START_MS + 60_000,
    2_000,
  ),
  START_MS + 64_000,
);

// Calculation 2 alone, over the layouts the width limit changes.

function users(positions: readonly Position[], prefix = "u"): EligibleUser[] {
  return positions.map((position, i) => ({
    userId: `${prefix}${String(i).padStart(4, "0")}`,
    position,
  }));
}

/** Everyone in one room, all live, nobody held. */
function oneRoom(
  of: readonly EligibleUser[],
  asleep: ReadonlySet<string> = new Set(),
): RoomsNow {
  return {
    roomRankOf: new Map(of.map((user) => [user.userId, 0])),
    heldForWidthIds: new Set(),
    heldIds: new Set(),
    liveIds: new Set(
      of.map((user) => user.userId).filter((userId) => !asleep.has(userId)),
    ),
  };
}

/** The rooms a result makes when handed back: each group a room, all live. */
function roomsOf(result: GroupsResult, of: readonly EligibleUser[]): RoomsNow {
  const roomRankOf = new Map<string, number>();
  result.groups.forEach((group, rank) => {
    for (const member of group.members) {
      roomRankOf.set(member.userId, rank);
    }
  });
  return {
    roomRankOf,
    heldForWidthIds: new Set(),
    heldIds: new Set(),
    liveIds: new Set(of.map((user) => user.userId)),
  };
}

function timeGroups(
  label: string,
  of: readonly EligibleUser[],
  rooms: RoomsNow | undefined,
  runs: number,
): GroupsResult {
  let counted = formGroupsCounted(
    of,
    STARTING_GROUP_PARAMETERS,
    rooms,
    distanceBetweenUsers,
  );
  const durations: number[] = [];
  for (let run = 0; run < runs; run++) {
    const started = performance.now();
    counted = formGroupsCounted(
      of,
      STARTING_GROUP_PARAMETERS,
      rooms,
      distanceBetweenUsers,
    );
    durations.push(performance.now() - started);
  }
  const millions = (n: number) => (n / 1_000_000).toFixed(2);
  console.log(
    `${label}: median ${median(durations).toFixed(1)} ms over ${String(runs)} runs; measured ${millions(counted.measured)} M, asked ${millions(counted.asked)} M; groups ${String(counted.result.groups.length)}, unplaced ${String(counted.result.unplacedUserIds.length)}, out for width ${String(counted.result.outForWidthUserIds.length)}`,
  );
  return counted.result;
}

/** A source of numbers from 0 to 1 that is the same at every run. */
function numbers(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return state / 2 ** 32;
  };
}

const RUNS = 5;

// One crowd 850 m across: 2,000 places on a grid inside a circle of 425 m.
const crowdPlaces: Position[] = [];
for (let row = -26; row <= 26 && crowdPlaces.length < 2_000; row += 1) {
  for (let col = -26; col <= 26 && crowdPlaces.length < 2_000; col += 1) {
    const m = col * 16.3;
    const n = row * 16.3;
    if (Math.hypot(m, n) <= 425) {
      crowdPlaces.push(at(ORIGIN, m, n));
    }
  }
}
const crowd = users(crowdPlaces);
timeGroups(
  `one crowd 850 m across, ${String(crowd.length)} users, cold`,
  crowd,
  undefined,
  RUNS,
);
timeGroups(
  `one crowd 850 m across, ${String(crowd.length)} users, one room`,
  crowd,
  oneRoom(crowd),
  RUNS,
);

// 1,000 in one spot, and a tail of 1,000 to 1.2 km.
const tail = users([
  ...Array.from({ length: 1_000 }, (_, i) => at(ORIGIN, 0.001 * i, 0)),
  ...Array.from({ length: 1_000 }, (_, i) => at(ORIGIN, 1.2 * (i + 1), 0)),
]);
timeGroups(
  "1,000 in one spot with a tail to 1.2 km, cold",
  tail,
  undefined,
  RUNS,
);
timeGroups("the same as one room past the limit", tail, oneRoom(tail), RUNS);

// A field 1.5 km across, cold and with its rooms.
const nextPlace = numbers(5);
const field = users(
  Array.from({ length: 2_000 }, () =>
    at(ORIGIN, 1_500 * nextPlace(), 1_500 * nextPlace()),
  ),
);
const fieldCold = timeGroups(
  "a field 1.5 km across, cold",
  field,
  undefined,
  RUNS,
);
timeGroups(
  "a field 1.5 km across, with its rooms",
  field,
  roomsOf(fieldCold, field),
  RUNS,
);

// One room of 2,000 whose open apps stand mostly 1,050 m from the rest, the
// two sides chained by 25 people with no room: the second pass runs.
const westCount = 1_500;
/** `count` places on a square grid 30 m across whose south-west corner is `fromM` metres east. */
const square = (count: number, fromM: number) => {
  const across = Math.ceil(Math.sqrt(count));
  return Array.from({ length: count }, (_, i) =>
    at(
      ORIGIN,
      fromM + (30 * (i % across)) / (across - 1),
      (30 * Math.floor(i / across)) / (across - 1),
    ),
  );
};
const side = users([...square(westCount, 0), ...square(500, 1_050)]);
const asleep = new Set(side.slice(1, westCount).map((user) => user.userId));
const chain = users(
  Array.from({ length: 25 }, (_, i) => at(ORIGIN, 70 + 40 * i, 0)),
  "s",
);
timeGroups(
  "one room of 2,000 parted by the limit, the second pass included",
  [...side, ...chain],
  oneRoom(side, asleep),
  RUNS,
);

// Everyone on a grid `spacingM` apart, but one pair 950 m apart. Each row is
// placed north of the first, where a degree of longitude is shorter, so a
// grid 1,001 m apart closes to about 991 m in its northern rows, inside the
// reach, and one 1,020 m apart stays more than 1 km apart in every row.
function alone(count: number, spacingM: number): EligibleUser[] {
  const across = Math.ceil(Math.sqrt(count));
  const places = Array.from({ length: count }, (_, i) =>
    at(ORIGIN, spacingM * (i % across), spacingM * Math.floor(i / across)),
  );
  places[1] = at(ORIGIN, 950, 0);
  return users(places);
}
for (const [count, runs] of [
  [2_000, RUNS],
  [3_000, 3],
  [3_001, 3],
] as const) {
  timeGroups(
    `everyone alone, each more than 1 km from the next, one pair 950 m apart, ${String(count)} users`,
    alone(count, 1_020),
    undefined,
    runs,
  );
  timeGroups(
    `everyone on a grid 1,001 m apart that closes to 991 m, one pair 950 m apart, ${String(count)} users`,
    alone(count, 1_001),
    undefined,
    runs,
  );
}

// The time of one distance and of one read of the table.
const CALLS = 10_000_000;
const a = at(ORIGIN, 0, 0);
const b = at(ORIGIN, 700, 300);
let sink = 0;
let started = performance.now();
for (let i = 0; i < CALLS; i += 1) {
  sink += distanceM(a, i % 2 === 0 ? b : a);
}
const distanceNs = ((performance.now() - started) * 1e6) / CALLS;
const table = pairDistances(
  users([a, b, at(ORIGIN, 10, 0)]),
  distanceBetweenUsers,
);
table.between(0, 1);
table.between(0, 2);
started = performance.now();
for (let i = 0; i < CALLS; i += 1) {
  sink += table.between(0, 1 + (i % 2));
}
const readNs = ((performance.now() - started) * 1e6) / CALLS;
console.log(
  `one distanceM: ${distanceNs.toFixed(1)} ns; one read of the table: ${readNs.toFixed(1)} ns (over ${String(CALLS)} calls each; ${String(sink > 0)})`,
);
