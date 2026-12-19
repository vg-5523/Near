import { describe, expect, it } from "vitest";
import { BRICK_FIXED, BRICK_GROUNDS, BRICK_PEOPLE, BRICK_YOU } from "./tokens";

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one: string, other: string): number {
  const [dark = 0, light = 0] = [luminance(one), luminance(other)].sort(
    (a, b) => a - b,
  );
  return (light + 0.05) / (dark + 0.05);
}

/** The least contrast for text, from the web's accessibility guidelines, level AA. */
const READABLE = 4.5;

describe("the room page's colours", () => {
  it("can be read: messages, names and figures on every person's pair", () => {
    for (const { face, deep } of [...BRICK_PEOPLE, BRICK_YOU]) {
      expect(contrast(BRICK_FIXED.ink, face)).toBeGreaterThan(READABLE);
      expect(contrast(deep, face)).toBeGreaterThan(READABLE);
      expect(contrast(BRICK_FIXED.white, deep)).toBeGreaterThan(READABLE);
    }
  });

  it("can be read: words on the grounds and the bars, light and dark", () => {
    for (const { bar, ground, text, soft, failed, field } of Object.values(
      BRICK_GROUNDS,
    )) {
      for (const words of [field.words, field.hint]) {
        expect(contrast(words, field.fill)).toBeGreaterThan(READABLE);
      }
      // A field is marked out from the bar it is on by its fill or its outline.
      expect(contrast(field.edge ?? field.fill, bar)).toBeGreaterThan(READABLE);
      for (const words of [text, soft, failed]) {
        expect(contrast(words, ground)).toBeGreaterThan(READABLE);
      }
      expect(contrast(BRICK_FIXED.onInkSoft, bar)).toBeGreaterThan(READABLE);
    }
    expect(contrast(BRICK_FIXED.onOffKey, BRICK_FIXED.offKey)).toBeGreaterThan(
      READABLE,
    );
  });

  it("keeps yellow for the reader", () => {
    expect(BRICK_PEOPLE.map((pair) => pair.face)).not.toContain(BRICK_YOU.face);
  });
});
