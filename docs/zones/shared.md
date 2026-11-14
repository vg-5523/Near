# The shared package

`packages/shared` holds what the server, the app and the sandbox must agree on: where a user is, how far apart two users are, and the calculations built on that. It is pure, so all three can load the same source.

## What it covers

Folders: `packages/shared`.

Not here: validation of anything that arrives from a phone. That belongs to the protocol's schemas.

## Invariants and contracts

- **`distanceM` and `positionAt` do not validate.** A coordinate that is not finite gives `NaN`, and a comparison with `NaN` is false, so a bad position would silently never be within any distance of anyone. A coordinate out of range gives an ordinary number. Whatever hands positions to this package has already checked them. Proof: none.
- **The source is loaded as it is written, by Node, Vite, Vitest and Metro.** There is no build step. It stays strippable one file at a time, and every relative import carries `.ts`. Proof: the type check, for the extension.
- **One distance function.** Everything that measures calls `distanceM`, so nothing disagrees about who is within a threshold. Proof: none.

## What has gone wrong

Nothing yet.

## Reuse

`positionAt` places a position at a distance and bearing from another. Read back with `distanceM` it is off by less than a millionth of a metre, within a few kilometres and away from the poles.

## How to verify

`npm run check`. The tests of this package need no device.
