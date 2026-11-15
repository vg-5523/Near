/**
 * Tests of how the theme is made: the appearance and its palette, the fact
 * face before and after it loads and with the face override, and the text
 * scale and factor with and without the scale override, on a phone whose own
 * scale is 1 and on one whose own scale is not.
 *
 * It imports `theme.ts` and `tokens.ts` alone: never the font's module, the
 * loaders or the provider.
 */

import { describe, expect, it } from "vitest";
import { makeTheme, typeStyle, type ThemeInput } from "./theme";
import { FACT_FONT_FAMILY, PALETTES, TYPE } from "./tokens";

const PLAIN: ThemeInput = {
  systemAppearance: "light",
  systemFontScale: 1,
  fontStatus: "loaded",
  overrides: {},
};

describe("the appearance", () => {
  it("follows the phone's appearance", () => {
    const theme = makeTheme({ ...PLAIN, systemAppearance: "dark" });
    expect(theme.appearance).toBe("dark");
    expect(theme.palette).toBe(PALETTES.dark);
  });

  it("is light when the phone says none", () => {
    expect(makeTheme({ ...PLAIN, systemAppearance: null }).appearance).toBe(
      "light",
    );
  });

  it("takes the override over the phone's appearance", () => {
    const theme = makeTheme({
      ...PLAIN,
      systemAppearance: "dark",
      overrides: { appearance: "light" },
    });
    expect(theme.appearance).toBe("light");
    expect(theme.palette).toBe(PALETTES.light);
  });
});

describe("the fact face", () => {
  it("is the system face until the font has loaded", () => {
    expect(makeTheme({ ...PLAIN, fontStatus: "loading" }).fact).toBeUndefined();
  });

  it("is Overpass once the font has loaded", () => {
    expect(makeTheme(PLAIN).fact).toBe(FACT_FONT_FAMILY);
  });

  it("stays the system face when the font failed", () => {
    expect(makeTheme({ ...PLAIN, fontStatus: "failed" }).fact).toBeUndefined();
  });

  it("is the system face with the face override, though the font loaded", () => {
    const theme = makeTheme({ ...PLAIN, overrides: { face: "system" } });
    expect(theme.fact).toBeUndefined();
  });

  it("leaves the read face the system's", () => {
    expect(makeTheme(PLAIN).read).toBeUndefined();
  });
});

describe("the text scale", () => {
  it("is the phone's own, with a factor of 1, with no override", () => {
    const theme = makeTheme({ ...PLAIN, systemFontScale: 1.3 });
    expect(theme.fontScale).toBe(1.3);
    expect(theme.textFactor).toBe(1);
  });

  it("is the override, multiplying text by it, on a phone at 1", () => {
    const theme = makeTheme({ ...PLAIN, overrides: { fontScale: 2 } });
    expect(theme.fontScale).toBe(2);
    expect(theme.textFactor).toBe(2);
  });

  it("is not applied twice on a phone whose own scale is not 1", () => {
    const theme = makeTheme({
      ...PLAIN,
      systemFontScale: 1.25,
      overrides: { fontScale: 2 },
    });
    expect(theme.fontScale).toBe(2);
    expect(theme.textFactor).toBe(1.6);
  });
});

describe("a role's text style", () => {
  it("sets a fact role in the fact face at its own numbers", () => {
    expect(typeStyle(TYPE.sender, makeTheme(PLAIN))).toEqual({
      fontFamily: FACT_FONT_FAMILY,
      fontSize: 14,
      lineHeight: 19,
      fontWeight: 700,
      letterSpacing: undefined,
    });
  });

  it("sets a read role in the system face", () => {
    expect(
      typeStyle(TYPE.message, makeTheme(PLAIN)).fontFamily,
    ).toBeUndefined();
  });

  it("leaves the phone's own scale to the platform, with no override", () => {
    const style = typeStyle(
      TYPE.message,
      makeTheme({ ...PLAIN, systemFontScale: 1.3 }),
    );
    expect(style.fontSize).toBe(16);
    expect(style.lineHeight).toBe(22);
  });

  it("multiplies by the factor, not the scale, on a phone whose own scale is not 1", () => {
    const style = typeStyle(
      TYPE.message,
      makeTheme({
        ...PLAIN,
        systemFontScale: 1.25,
        overrides: { fontScale: 2 },
      }),
    );
    expect(style.fontSize).toBeCloseTo(25.6, 10);
    expect(style.lineHeight).toBeCloseTo(35.2, 10);
  });

  it("multiplies size and line by the text factor", () => {
    const style = typeStyle(
      TYPE.message,
      makeTheme({ ...PLAIN, overrides: { fontScale: 2 } }),
    );
    expect(style.fontSize).toBe(32);
    expect(style.lineHeight).toBe(44);
  });

  it("gives tracking as a fraction of the size drawn", () => {
    const style = typeStyle(
      TYPE.roomName,
      makeTheme({ ...PLAIN, overrides: { fontScale: 2 } }),
    );
    expect(style.letterSpacing).toBeCloseTo(0.32, 10);
  });

  it("stops a role with a largest size there, with an override", () => {
    const style = typeStyle(
      TYPE.introHeadline,
      makeTheme({ ...PLAIN, overrides: { fontScale: 2 } }),
    );
    expect(style.fontSize).toBe(40);
    expect(style.lineHeight).toBe(46);
  });

  it("stops it there on a phone at a large scale of its own, which the platform applies", () => {
    const style = typeStyle(
      TYPE.introHeadline,
      makeTheme({ ...PLAIN, systemFontScale: 2 }),
    );
    expect(style.fontSize).toBe(20);
    expect(style.lineHeight).toBe(23);
  });

  it("lets a role with a largest size grow below it", () => {
    const style = typeStyle(
      TYPE.introHeadline,
      makeTheme({ ...PLAIN, overrides: { fontScale: 1.2 } }),
    );
    expect(style.fontSize).toBeCloseTo(38.4, 10);
  });
});
