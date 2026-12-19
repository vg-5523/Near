import { describe, expect, it } from "vitest";
import { footInsetOf } from "./footInset";

describe("footInsetOf", () => {
  it("takes a bar's inset as it is told, up or down", () => {
    expect(footInsetOf(24, 48)).toBe(24);
    expect(footInsetOf(48, 24)).toBe(48);
    expect(footInsetOf(0, 34)).toBe(0);
  });

  it("keeps the bar's while the inset is a keyboard's", () => {
    expect(footInsetOf(336.4, 24)).toBe(24);
  });

  it("gives up nothing when the keyboard was open from the first", () => {
    expect(footInsetOf(336.4, 0)).toBe(0);
  });
});
