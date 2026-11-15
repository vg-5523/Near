/**
 * Tests of the form the name key gives its words, from what it measured.
 */

import { describe, expect, it } from "vitest";
import {
  linesFor,
  linesIn,
  nameKeyForm,
  sentenceParts,
  type NameFormInput,
} from "./nameKeyForm";

const OTTER = sentenceParts("You are Curious Otter here.", "Curious Otter");

/** The input with the sentence kept, nothing asked, and both counts as given. */
function measured(
  sentenceLines: number | null,
  fromNameLines: number | null,
  more: Partial<NameFormInput> = {},
): NameFormInput {
  return {
    isNameAlone: false,
    isAsking: false,
    parts: OTTER,
    sentenceLines,
    fromNameLines,
    ...more,
  };
}

describe("sentenceParts", () => {
  it("cuts the sentence round the name", () => {
    expect(OTTER).toEqual({
      sentence: "You are Curious Otter here.",
      before: "You are ",
      after: " here.",
      isNamed: true,
      fromName: "Curious Otter here.",
    });
  });

  it("keeps the whole sentence before when the name is not in it", () => {
    expect(sentenceParts("You are here.", "Curious Otter")).toEqual({
      sentence: "You are here.",
      before: "You are here.",
      after: "",
      isNamed: false,
      fromName: "",
    });
  });

  it("finds no empty name", () => {
    expect(sentenceParts("You are  here.", "").isNamed).toBe(false);
  });
});

describe("linesIn", () => {
  it("counts lines of the line as drawn", () => {
    expect(linesIn(17, 17)).toBe(1);
    expect(linesIn(34, 17)).toBe(2);
    // A phone's own scale of 1.3 draws a line of 17 at 22.1.
    expect(linesIn(44.2, 17 * 1.3)).toBe(2);
  });

  it("takes a height a little off the line to the nearest count", () => {
    expect(linesIn(17.4, 17)).toBe(1);
    expect(linesIn(33.6, 17)).toBe(2);
  });
});

describe("linesFor", () => {
  it("gives the count measured for the same text", () => {
    expect(linesFor({ text: "a b", lines: 2 }, "a b")).toBe(2);
  });

  it("knows no count for other text, or none measured", () => {
    expect(linesFor({ text: "a b", lines: 2 }, "a c")).toBeNull();
    expect(linesFor(null, "a b")).toBeNull();
  });
});

describe("nameKeyForm", () => {
  it("chooses no form while either count is unknown", () => {
    expect(nameKeyForm(measured(null, null))).toBeNull();
    expect(nameKeyForm(measured(1, null))).toBeNull();
    expect(nameKeyForm(measured(null, 1))).toBeNull();
  });

  it("stands the name alone where the bar sheds the sentence, measured or not", () => {
    expect(nameKeyForm(measured(null, null, { isNameAlone: true }))).toBe(
      "nameAlone",
    );
    expect(nameKeyForm(measured(1, 1, { isNameAlone: true }))).toBe(
      "nameAlone",
    );
  });

  it("puts the sentence on one line when it fills one, asking or not", () => {
    expect(nameKeyForm(measured(1, 1))).toBe("oneLine");
    expect(nameKeyForm(measured(1, 1, { isAsking: true }))).toBe("oneLine");
  });

  it("breaks before the name when the part from the name fills one line", () => {
    expect(nameKeyForm(measured(2, 1))).toBe("broken");
  });

  it("never breaks while another name is asked for", () => {
    expect(nameKeyForm(measured(2, 1, { isAsking: true }))).toBe("nameAlone");
  });

  it("never breaks with no words before the name", () => {
    const parts = sentenceParts("Curious Otter is you here.", "Curious Otter");
    expect(nameKeyForm(measured(2, 1, { parts }))).toBe("nameAlone");
    const spaced = sentenceParts(" Curious Otter here.", "Curious Otter");
    expect(nameKeyForm(measured(2, 1, { parts: spaced }))).toBe("nameAlone");
  });

  it("never breaks a sentence the name is not in", () => {
    const parts = sentenceParts("You are here.", "Curious Otter");
    expect(nameKeyForm(measured(2, 1, { parts }))).toBe("nameAlone");
  });

  it("stands the name alone when the part from the name fills more than one line", () => {
    expect(nameKeyForm(measured(2, 2))).toBe("nameAlone");
    expect(nameKeyForm(measured(3, 2))).toBe("nameAlone");
  });
});
