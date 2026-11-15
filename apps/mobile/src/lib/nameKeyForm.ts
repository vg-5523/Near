/**
 * The form the top bar's name key gives its words, from what the key
 * measured: the sentence on one line when it fits there; else broken before
 * the name, so the name and what follows stay together on the second line,
 * when that part fits on one line, there are words before the name, and no
 * other name is being asked for; else the name alone. From the text scale at
 * which the bar sheds, the name stands alone whatever was measured.
 *
 * The key measures by laying the sentence, and the part of it from the name
 * on, out unseen at its words' width, and turns each height into lines. A
 * count is kept with the text it was measured for, so a count for other text,
 * such as the name before a change, is unknown; until both counts are known
 * no form is chosen and the key shows no words, never a wrong form.
 *
 * Owns: the rule from the measured lines to the words' form.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

/** A form of the name key's words. */
export type NameForm = "oneLine" | "broken" | "nameAlone";

/** The sentence, cut round the reader's name in it. */
export interface SentenceParts {
  readonly sentence: string;
  /** What comes before the name; the whole sentence when the name is not in it. */
  readonly before: string;
  readonly after: string;
  /** Whether the name was found in the sentence. */
  readonly isNamed: boolean;
  /** The part of the sentence from the name on, as the broken form's second line draws it; empty when the name is not in it. */
  readonly fromName: string;
}

/** How many lines a text filled when it was laid out, with the text. */
export interface MeasuredLines {
  readonly text: string;
  readonly lines: number;
}

/** What the form is chosen from. */
export interface NameFormInput {
  /** Whether the bar sheds the sentence at this text scale. */
  readonly isNameAlone: boolean;
  readonly isAsking: boolean;
  readonly parts: SentenceParts;
  /** The lines the whole sentence filled; `null` while unknown. */
  readonly sentenceLines: number | null;
  /** The lines the part from the name on filled; `null` while unknown. */
  readonly fromNameLines: number | null;
}

/** The lines a text fills to stand in a form of one line. */
const ONE_LINE = 1;

/** `sentence` cut round the first place `name` stands in it. */
export function sentenceParts(sentence: string, name: string): SentenceParts {
  const at = name === "" ? -1 : sentence.indexOf(name);
  if (at < 0) {
    return {
      sentence,
      before: sentence,
      after: "",
      isNamed: false,
      fromName: "",
    };
  }
  const after = sentence.slice(at + name.length);
  return {
    sentence,
    before: sentence.slice(0, at),
    after,
    isNamed: true,
    fromName: name + after,
  };
}

/** How many lines a text `height` high fills, each `line` high as drawn. */
export function linesIn(height: number, line: number): number {
  return Math.round(height / line);
}

/** The lines `measured` holds for `text`; `null` when nothing was measured or it was measured for other text. */
export function linesFor(
  measured: MeasuredLines | null,
  text: string,
): number | null {
  return measured !== null && measured.text === text ? measured.lines : null;
}

/** The form the words take; `null` while the bar keeps the sentence and either count is unknown, when no words are shown. */
export function nameKeyForm(input: NameFormInput): NameForm | null {
  const { isNameAlone, isAsking, parts, sentenceLines, fromNameLines } = input;
  if (isNameAlone) {
    return "nameAlone";
  }
  if (sentenceLines === null || fromNameLines === null) {
    return null;
  }
  if (sentenceLines === ONE_LINE) {
    return "oneLine";
  }
  const hasWordsBefore = parts.isNamed && parts.before.trim() !== "";
  if (!isAsking && hasWordsBefore && fromNameLines === ONE_LINE) {
    return "broken";
  }
  return "nameAlone";
}
