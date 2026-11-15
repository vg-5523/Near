/**
 * The route `/audio-trial`: the recording trial, in a development bundle only
 * (DIAG(audio-trial)).
 *
 * The trial is loaded by a `require` inside the `__DEV__` test, never by an
 * import: the bundler folds `__DEV__` to false in a built bundle and drops the
 * branch before it collects what the branch requires, so neither the trial nor
 * the audio library is in that bundle. There the route draws nothing.
 */

import type { AudioTrialScreen as AudioTrialScreenComponent } from "../src/trials/AudioTrialScreen";

/** The route `/audio-trial`. */
export default function AudioTrialRoute() {
  if (__DEV__) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- inside the __DEV__ test a built bundle drops this require, where a static import would put the trial and the audio library in it
    const { AudioTrialScreen } = require<{
      readonly AudioTrialScreen: typeof AudioTrialScreenComponent;
    }>("../src/trials/AudioTrialScreen");
    return <AudioTrialScreen />;
  }
  return null;
}
