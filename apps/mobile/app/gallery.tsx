/**
 * The route `/gallery`: the development gallery, in a development bundle only.
 *
 * The gallery is loaded by a `require` inside the `__DEV__` test, never by an
 * import: the bundler folds `__DEV__` to false in a built bundle and drops the
 * branch before it collects what the branch requires, so the gallery and its
 * made-up data are not in that bundle. There the route draws nothing.
 */

import type { GalleryScreen as GalleryScreenComponent } from "../src/gallery/GalleryScreen";

/** The route `/gallery`. */
export default function GalleryRoute() {
  if (__DEV__) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- inside the __DEV__ test a built bundle drops this require, where a static import would put the gallery in it
    const { GalleryScreen } = require<{
      readonly GalleryScreen: typeof GalleryScreenComponent;
    }>("../src/gallery/GalleryScreen");
    return <GalleryScreen />;
  }
  return null;
}
