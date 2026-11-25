/**
 * The room page's first screen, before the location question: what the app
 * does, what it does with the reader's location, the promise that nobody is
 * shown where they are, and the way on to the system's question.
 *
 * Its words are the same whenever it stands. Whether it stands is
 * `firstScreenStands`'s rule, which the page follows and hands the model as
 * an input (`roomPage.ts`).
 *
 * Owns: the rule for when the first screen stands.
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

/** What decides whether the first screen stands. */
export interface FirstScreenFacts {
  /** Whether the location question was still ahead as the app started. */
  readonly wasQuestionAhead: boolean;
  /** Whether the reader has gone on from the first screen. */
  readonly hasGoneOn: boolean;
  /** Whether a made-up position is in use now, so the device is not asked. */
  readonly isMadeUp: boolean;
}

/**
 * Whether the first screen stands: the question was ahead as the app
 * started, the reader has not gone on, and no made-up position is in use. A
 * made-up position saved while it stands takes it away, so that position is
 * reported at once; one cleared again before the reader has gone on brings it
 * back, and nothing is asked until Continue.
 */
export function firstScreenStands(facts: FirstScreenFacts): boolean {
  return facts.wasQuestionAhead && !facts.hasGoneOn && !facts.isMadeUp;
}
