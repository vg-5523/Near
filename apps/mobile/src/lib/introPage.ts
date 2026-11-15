/**
 * The room page's first screen, before the location question: what the app
 * does, what it does with the reader's location, the promise that nobody is
 * shown where they are, and the way on to the system's question.
 *
 * Its words are the same whenever it stands; whether it stands is the page's
 * input, and the model's to decide (`roomPage.ts`).
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

/** A sentence on the reader's thread, above the promise. */
export type IntroSentence = "intro.uses" | "intro.sees";

/** The first screen: its headline, the sentences on the reader's thread, the promise over Continue, and Continue's word. */
export interface IntroPart {
  readonly headline: "intro.headline";
  readonly sentences: readonly IntroSentence[];
  readonly promise: "intro.promise";
  readonly goOn: "intro.continue";
}

/** The first screen; one object, so a model that keeps it keeps the same part. */
export const INTRO_PART: IntroPart = {
  headline: "intro.headline",
  sentences: ["intro.uses", "intro.sees"],
  promise: "intro.promise",
  goOn: "intro.continue",
};
