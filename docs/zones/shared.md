# The shared package

`packages/shared` holds what the server, the app and the sandbox must agree on: where a user is, how far apart two users are, and the calculations built on that. It is pure, so all three can load the same source.

## What it covers

Folders: `packages/shared`.

Not here: validation of anything that arrives from a phone. That belongs to the protocol's schemas.

## Invariants and contracts

- **`distanceM` and `positionAt` do not validate.** A coordinate that is not finite gives `NaN`, and a comparison with `NaN` is false, so a bad position would silently never be within any distance of anyone. A coordinate out of range gives an ordinary number. Whatever hands positions to this package has already checked them. Proof: none.
- **The source is loaded as it is written, by Node, Vite, Vitest and Metro.** There is no build step. It stays strippable one file at a time, and every relative import carries `.ts`. Proof: the type check, for the extension.
- **One distance function.** Everything that measures calls `distanceM`, so nothing disagrees about who is within a threshold. Proof: none.
- **Every threshold and every tie is decided with `distanceM`'s own number.** A faster search may use a cheaper measure to discard pairs, never to decide one. Proof: spec 001 case 14 for the tie, and the two tests of a distance exactly on a threshold.
- **The widening ends only because of the parameter floors,** and the list of search distances is built before the input is read. Loosening a floor makes the calculation loop even on an empty input. Proof: spec 001 case 16.
- **The grouping's work grows with the square of the number of users:** every pair is measured in step 1, and the unplaced are measured again on every pass. A reviewer's estimate, not a measurement of the module, is a sixth of a second at 5,000 users. It runs to the end without yielding, so it holds the server's one thread for that long. A grid of cells one search distance wide is the change that would lift it. Proof: none.
- **A user id is a secret.** An error here carries it as a field, never in its message. Proof: the test of `RepeatedUserError`'s message.
- **The calculations check their parameters and nothing else.** `now`, report times and positions are taken as given: a report stamped later than `now` is eligible, and an empty input is an answer. Proof: none.

- **Nothing about another user's whereabouts is worked out from anything but the centre of their privacy square** (`cellCentre` in `reach.ts`). `distanceM` to another user's true position is for grouping, which never leaves the server; anything a phone is told goes through square centres, as `roomReachM` does. Proof: `reach.test.ts`, a layout where the two measures round differently; the server's welcome cases fail with the true position planted.
- **The privacy grid is fixed to the earth and depends on the square size alone.** It is not centred on any user, so a user cannot shift it by where they stand, and the same position always gives the same square. Rows are exactly one square tall from the south pole; each row is cut into a whole number of squares, so they are wider than tall near the poles, and the rows nearest a pole are rings. Changing how squares are laid out changes every square at once, which is fine; making them depend on anything else is not. Proof: `reach.test.ts` (one centre for every position in a square, the antimeridian, the poles).
- **A reach on a step's boundary stays there,** and a reach of zero is one step. `roundUpToStep` is tested on plain numbers at a boundary, one under and one over.

## What has gone wrong

- Two parameters were tested at one value only, so replacing either by that literal passed every test. A parameter is tested at two values or it is not tested.
- A check that a fixture was sound measured two freshly built positions, not the fixture's own, so editing the fixture left it passing.

## Reuse

`positionAt` places a position at a distance and bearing from another. `cellCentre`, `roundUpToStep` and `roomReachM` for anything measured to another user. Read back with `distanceM` it is off by less than a millionth of a metre, within a few kilometres and away from the poles.

## How to verify

`npm run check`. The tests of this package need no device.
