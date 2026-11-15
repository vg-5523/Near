# The sandbox

A browser page of dots that runs the grouping calculation on every change. It is how the owner watches the calculation, tunes its parameters and designs the rules for change over time. It talks to no server.

## What it covers

Folders: `apps/sandbox`.

Not here: the calculation itself, which is in `packages/shared`. Made-up positions for a demo on phones come from the app's own position override, not from this page.

## Invariants and contracts

- **The page shows what the calculation computed and nothing else.** It hands the calculation real `Position`s, and every distance the page shows comes from `packages/shared` (a group's width and farthest pair from `farthestPair`, the dashed lines from `partedPairs`, the rings from `outForWidthUserIds`). A dot the result puts in neither list is an error the page shows, not something it draws its own way. Proof: none; a reviewer followed one dot from a click to the picture.
- **The page remembers who is together only through `room-memory.ts`.** While "Remember who is together" is ticked, the last result's groups are handed in as rooms, every dot live and nobody held; a group takes the number of the room it holds more than half of, the older if two, so a room's number moves only when most of it does. Removing a dot leaves its id in the memory, which the calculation ignores. Proof: `apps/sandbox/src/room-memory.test.ts`.
- **One gesture at a time, owned by the pointer that started it, and it holds the user's id.** Anything that removes or reorders dots while a gesture is in progress must go through that id. A gesture ends as soon as its left button is up. Proof: none.
- **A group's colour is a number held by the id of its lowest founding member,** let go when that id leads no group any more. The ground and the list read the same map, which is the only reason they agree. A group whose lowest founding member changes and changes back may return in another colour. Proof: `apps/sandbox/src/group-look.test.ts`.
- **The flat map is true only near where it starts,** so the view's centre is clamped. Proof: `apps/sandbox/src/viewport.test.ts`.
- **An empty or half-typed parameter field is `NaN` on purpose,** so that the calculation does the refusing and the page shows its words.
- **The refusal line hides through the `hidden` attribute.** A `display` rule on it in the stylesheet would show it for ever.
- **Resizing resets the canvas context,** so the drawing code sets every style it uses, every time.
- **The page draws only when the browser paints.** In a background tab nothing appears, and a click does nothing, until the tab is shown. An automation tool's hidden tab behaves the same way until its first screenshot.

## What has gone wrong

- A drag remembered a dot's place in the list. Removing another dot during the drag made a different user follow the pointer.
- Colour by position in the result made an untouched group change colour whenever an earlier group formed or dissolved. Colour by a hash of the id then put every id into one of two hue families. A sequence that never reused a number wrapped onto its first hues after a few dozen groups.
- A test of that last fault failed for a rounding accident and would have passed on the fault with one fewer round. A test is seen to fail for the reason it names.
- A scripted `pointermove` that does not set `buttons` reports no button down, which ends the gesture. A probe that drives the page from script sets `buttons` on every event.

## Reuse

`group-look.ts` for anything about how a group looks; `viewport.ts` for every conversion between pixels and positions.

## How to verify

`npm run check`, then the page in a real browser: empty, one dot, a few hundred, and a refused parameter. Only a person can check a real mouse with two buttons held, touch, and whether colours read as different on a screen.
