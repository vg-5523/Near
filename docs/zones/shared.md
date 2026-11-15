# The shared package

`packages/shared` holds what the server, the app and the sandbox must agree on: where a user is, how far apart two users are, and the calculations built on that. It is pure, so all three can load the same source.

## What it covers

Folders: `packages/shared`.

Not here: validation of anything that arrives from a phone. That belongs to the protocol's schemas.

## Invariants and contracts

- **`distanceM` and `positionAt` do not validate.** A coordinate that is not finite gives `NaN`, and a comparison with `NaN` is false, so a bad position would silently never be within any distance of anyone. A coordinate out of range gives an ordinary number. Whatever hands positions to this package has already checked them. Proof: none.
- **The source is loaded as it is written, by Node, Vite, Vitest and Metro.** There is no build step. It stays strippable one file at a time, and every relative import carries `.ts`. Proof: the type check, for the extension.
- **One distance function.** Everything that measures calls `distanceM`, so nothing disagrees about who is within a threshold. Proof: none.
- **In calculation 2 only the table measures.** Every distance of one calculation is measured at most once, by `pair-distances.ts`, up to `PAIR_TABLE_MAX_USERS` users, and the calculation's other files (`groups.ts`, `group-steps.ts`, `room-parts.ts`, `width.ts`, `companies.ts`) ask it and never read a position to measure; `groups.ts` reads positions only for the sweep and for the four extremes of the check of width. `group-views.ts` measures for itself and is never called by the calculation. Proof: spec 001 case 38, seen to fail with a check of width that measured positions, and with the table's keeping removed; `pair-distances.test.ts`.
- **Every threshold and every tie is decided with `distanceM`'s own number.** A faster search may use a cheaper measure to discard pairs, never to decide one. Proof: spec 001 case 14 for the tie, and the two tests of a distance exactly on a threshold.
- **The widening ends only because of the parameter floors,** and the list of search distances is built before the input is read. Loosening a floor makes the calculation loop even on an empty input. Proof: spec 001 case 16.
- **The grouping's work grows with the square of the number of users,** even with the table: every pair is asked of it in step 1, and the unplaced are asked again on every pass, of both runs when the second is made. Measured by `scripts/room-step.probe.ts` on this shared machine (2026-11-15; times vary by half from run to run): a distance takes about 25 ns and a read of the table about 8 ns; the worst layout, everyone alone with one pair 950 m apart, takes about 0.35 to 0.4 s at 2,000 users (24 million asks), 0.85 to 2.4 s at 3,000, and 2.5 to 3 s at 3,001, where there is no table; today's calculation took 0.28 s at 2,000 and 0.62 s at 3,000 on the same machine. It runs to the end without yielding, so it holds the server's one thread for that long, and `recalculate` warns when a calculation takes longer than 250 ms. A grid of cells one search distance wide is the change that would lift it. Proof: the probe.
- **A user id is a secret.** An error here carries it as a field, never in its message. Proof: the test of `RepeatedUserError`'s message.
- **Calculation 2's free run is today's calculation, and is the answer whenever no group of it is wider than the take width.** Only then do parts, rule C, the companies and the second run apply, so every existing result stands wherever nothing has to be refused. Proof: spec 001 case 37, each of spec 001's group cases with a far line that makes the second run, cold and warm, seen to fail with kept members made founding members at once.
- **Every group is at most the limit wide, and nobody joins a room's kept members unless within the take width of all of them.** The companies (`companies.ts`) hold it: a join is asked of whole companies, and a refusal is remembered for whatever either grows into, from both sides. Proof: spec 001 case 34 at two limits, seen to fail with the joining step accepting every join; `companies.test.ts`, seen to fail with the refusal folded into the new root from one side only.
- **An id in the rooms handed in that is not among the users is ignored, never thrown on.** The step removes the timed out from rooms but not from its holds. Proof: spec 001 case 32, seen to fail with a held id that is not a user thrown on.
- **The order of the second run decides who gets a last place.** Kept members first by room rank, then people in a room before people in none, then the sweep west to east; in the joining step, people in a room first. A fixture whose result depends on the sweep is a line built due east or west with `positionAt`, its users at least 1 m apart along it; a line built northward from a point that is a user can tie in longitude. Proof: spec 001 cases 13, 27, 27a, 29a, 29b and 33, each seen to fail with its key of the order removed.
- **The calculations check their parameters and nothing else.** `now`, report times and positions are taken as given: a report stamped later than `now` is eligible, and an empty input is an answer. Proof: none.

- **No distance a phone is told is measured to another user's true position, only to the centre of their privacy square** (`cellCentre` in `reach.ts`). `distanceM` between true positions decides grouping, and who shares a room is sent; the distances themselves never leave the server. Anything measured for a phone goes through square centres, as `roomReachM` does. Proof: `reach.test.ts`, a layout where the two measures round differently; the server's spec 003 cases fail with the true position planted.
- **The largest is taken over the distances to the centres, never by first choosing the truly farthest member and measuring to their square.** That rule gives the same answer in most layouts, and it leaks: which square is measured to flips where two true distances tie. Proof: `reach.test.ts`, "takes the largest distance to a centre", seen to fail under that rule.
- **The privacy grid is fixed to the earth and depends on the square size alone.** It is not centred on any user, so a user cannot shift it by where they stand, and the same position always gives the same square. Rows are exactly one square tall from the south pole; each row is cut into a whole number of squares, at least one, so they are wider than tall near the poles, and each row touching a pole is one to three wedges. Changing how squares are laid out changes every square at once, which is fine; making them depend on anything else is not. Proof: `reach.test.ts` (one centre for every position in a square at four latitudes, longitude 180 and -180 at two latitudes, the poles, and the north pole's partial row of 1,000 m squares).
- **Squares are worked out on the server only.** A cosine can differ in its last bit between JavaScript engines, and it reaches a square only through its row's column count: an engine that got the same count would give every square of the row the same, and one that got another count would give every square of that row differently. Proof: none.
- **A bad coordinate or setting gives `NaN`, not an error.** `cellCentre` and `roomReachM` do not validate: a coordinate out of range or not finite, or a square of 0, gives `NaN` or a wrong square silently. Positions are stopped by the protocol's schema, and settings by `checkReachSettings`, which the server's config calls at start; `roomReachM` does not call it on each use. Proof: `reach.test.ts` and `apps/server/src/config.test.ts` for the settings.
- **Changing the square's size between runs lets an observer of both runs overlay the two grids** and place a member within the overlap of two squares. Keep one size. Proof: none.
- **A reach on a step's boundary stays there,** and a reach of zero is one step. `roundUpToStep` is tested on plain numbers at a boundary, one under and one over.

## What has gone wrong

- Two parameters were tested at one value only, so replacing either by that literal passed every test. A parameter is tested at two values or it is not tested. The width cases each run at two limits and margins, every distance scaled.
- A check that a fixture was sound measured two freshly built positions, not the fixture's own, so editing the fixture left it passing.

## Reuse

`formGroupsWith` and `formGroupsCounted` run calculation 2 with a measure handed in, for a probe or a test that must count or control distances. `farthestPair` and `partedPairs` (`group-views.ts`) for what a page draws off a result. `positionAt` places a position at a distance and bearing from another. Read back with `distanceM` it is off by less than a millionth of a metre, within a few kilometres and away from the poles. `cellCentre` and `roomReachM` for anything measured to another user.

## How to verify

`npm run check`. The tests of this package need no device.
