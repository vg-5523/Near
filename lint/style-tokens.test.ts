/**
 * Tests of the `proximity/style-tokens` lint rule, through ESLint's own
 * `RuleTester`: each kind of style the rule reads, each way a value reaches a
 * style, and each file the rule must judge or leave alone, with what must pass
 * beside what must fail.
 */

import { RuleTester } from "eslint";
import { join } from "node:path";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { ROOT } from "../workspaces.js";
import { mergeListeners, styleTokens } from "./style-tokens.js";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const MOBILE = join(ROOT, "apps", "mobile");
const COMPONENT = join(MOBILE, "src", "components", "Case.tsx");
const SCREEN = join(MOBILE, "src", "screens", "CaseScreen.tsx");
const ROUTE = join(MOBILE, "app", "case.tsx");
const GALLERY_ROUTE = join(MOBILE, "app", "gallery.tsx");
const GALLERY_FILE = join(MOBILE, "src", "gallery", "boards", "CaseBoard.tsx");
const THEME_FILE = join(MOBILE, "src", "theme", "ThemeProvider.tsx");
const MEASURES_FILE = join(MOBILE, "src", "theme", "parts", "case.ts");
const MOBILE_TEST = join(MOBILE, "src", "components", "Case.test.tsx");
const MOBILE_TS_TEST = join(MOBILE, "src", "lib", "case.test.ts");
const SERVER = join(ROOT, "apps", "server", "src", "case.ts");
const SANDBOX = join(ROOT, "apps", "sandbox", "src", "case.tsx");
const LOOKALIKE = join(ROOT, "apps", "mobilex", "src", "case.tsx");

const tester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

/** Code that hands `body` to `StyleSheet.create` as the `a` style. */
function sheet(body: string): string {
  return `const styles = StyleSheet.create({ a: { ${body} } });`;
}

/** Code that writes `expression` as a View's `style` attribute. */
function attribute(expression: string, prop = "style"): string {
  return `const e = <View ${prop}={${expression}} />;`;
}

function bad(
  name: string,
  code: string,
  messageId: string,
  count = 1,
  filename = COMPONENT,
): RuleTester.InvalidTestCase {
  return {
    name,
    code,
    filename,
    errors: Array.from({ length: count }, () => ({ messageId })),
  };
}

function good(
  name: string,
  code: string,
  filename = COMPONENT,
): RuleTester.ValidTestCase {
  return { name, code, filename };
}

/** Every violation that a `.ts` file can hold. */
const EVERY_TS_VIOLATION = [
  sheet('padding: 12, fontFamily: "Overpass", fontWeight: "700"'),
  'import { PALETTES } from "../theme/tokens";',
].join("\n");

/** Every violation, for each file the rule leaves alone. */
const EVERY_VIOLATION = [EVERY_TS_VIOLATION, attribute("{ width: 7 }")].join(
  "\n",
);

tester.run("style-tokens", styleTokens, {
  valid: [
    good("0 and 1 in a sheet", sheet("margin: 0, opacity: 1, top: -0")),
    good("0 and 1 in a style attribute", attribute("{ width: 0, opacity: 1 }")),
    ...["flex", "flexGrow", "flexShrink", "zIndex", "aspectRatio"].map((key) =>
      good(`${key} takes any number`, sheet(`${key}: 3`)),
    ),
    good("aspectRatio takes a fraction", sheet("aspectRatio: 16 / 9")),
    good("a negative zIndex", sheet("zIndex: -2")),
    good(
      "a doubled token and a negated token",
      sheet("width: space.md + space.md, marginTop: -space.sm"),
    ),
    good(
      "tokens and measures",
      sheet(
        "padding: space.md, width: measures.keyWidth, fontFamily: type.body.family, fontWeight: type.body.weight, marginTop: -space.sm",
      ),
    ),
    good(
      "arithmetic on tokens",
      sheet("fontSize: type.body.size * theme.textScale, left: a + b"),
    ),
    good(
      "a string for a key that is not a face or a weight",
      sheet('alignItems: "center", width: "50%", position: "absolute"'),
    ),
    good("a number in a string", attribute('{ width: "12px" }')),
    good("a template with no number written", attribute("{ width: `${n}%` }")),
    good("a style attribute given a variable", attribute("styles.a")),
    good(
      "a style attribute given an array of styles",
      attribute("[styles.a, isOn && styles.b]"),
    ),
    good("a style attribute given a call", attribute("pick(12)")),
    good("a variable spread into a style", attribute("{ ...base, flex: 1 }")),
    good(
      "a number held in a variable",
      "const n = 12;\n" + attribute("{ width: n }"),
    ),
    good("a number in a prop that is not a style", attribute("12", "hitSlop")),
    good("a number in a call inside a style", sheet("width: scale(12)")),
    good("a number used as an index", sheet("width: sizes[2]")),
    good("a comparison in a condition", attribute("count > 2 && styles.a")),
    good("an object not handed to a style", "const o = { padding: 12 };"),
    good("another call", "const o = make({ padding: 12 });"),
    good(
      "a font string outside a style",
      'const o = { fontFamily: "Overpass" };',
    ),
    good("a theme file", EVERY_VIOLATION, THEME_FILE),
    good(
      "a measures file",
      "export const pad = 12;\n" + EVERY_TS_VIOLATION,
      MEASURES_FILE,
    ),
    good("a .tsx test file", EVERY_VIOLATION, MOBILE_TEST),
    good("a .ts test file", sheet("padding: 12"), MOBILE_TS_TEST),
    good("a server file", sheet("padding: 12"), SERVER),
    good("a sandbox file", EVERY_VIOLATION, SANDBOX),
    good("a folder whose name starts with mobile", EVERY_VIOLATION, LOOKALIKE),
    good(
      "PALETTES imported inside the theme",
      'import { PALETTES } from "./tokens";',
      THEME_FILE,
    ),
    good(
      "another token imported",
      'import { colors, space } from "../theme/tokens";',
    ),
    good(
      "the gallery route names the gallery's types and requires it",
      [
        'import type { Scene } from "../src/gallery/scenes";',
        'import type * as Gallery from "../src/gallery";',
        'type T = import("../src/gallery/scenes").Scene;',
        'export type { Scene } from "../src/gallery/scenes";',
        'const g = __DEV__ ? (require("../src/gallery") as typeof Gallery) : null;',
      ].join("\n"),
      GALLERY_ROUTE,
    ),
    good(
      "a filename that is not absolute is not judged",
      EVERY_VIOLATION,
      join("apps", "mobile", "src", "components", "Case.tsx"),
    ),
    good(
      "the gallery imports itself",
      'import { scenes } from "../scenes";\nimport { a } from "../index";',
      GALLERY_FILE,
    ),
    good(
      "a folder whose name starts with gallery",
      'import { a } from "../galleryish/x";',
      COMPONENT,
    ),
    good(
      "a test may import the gallery",
      'import { scenes } from "../gallery/scenes";',
      MOBILE_TEST,
    ),
  ],
  invalid: [
    bad("padding: 12 in a sheet", sheet("padding: 12"), "rawNumber"),
    bad(
      "{ width: 7 } in a style attribute",
      attribute("{ width: 7 }"),
      "rawNumber",
    ),
    bad(
      "a number in a *Style attribute",
      attribute("{ padding: 8 }", "contentContainerStyle"),
      "rawNumber",
    ),
    bad("a fraction", sheet("opacity: 0.5"), "rawNumber"),
    bad("a negative number", sheet("marginTop: -12"), "rawNumber"),
    bad("minus one", sheet("marginTop: -1"), "rawNumber"),
    bad("a number with a plus sign", sheet("marginTop: +4"), "rawNumber"),
    bad("a number weight", sheet("fontWeight: 700"), "rawNumber"),
    bad('fontFamily: "Overpass"', sheet('fontFamily: "Overpass"'), "rawFont"),
    bad('fontWeight: "700"', sheet('fontWeight: "700"'), "rawFont"),
    bad('fontWeight: "bold"', sheet('fontWeight: "bold"'), "rawFont"),
    bad("a font in a template", sheet("fontFamily: `Overpass`"), "rawFont"),
    bad(
      "a font in a style attribute",
      attribute('{ fontFamily: "Overpass" }'),
      "rawFont",
    ),
    bad(
      "a nested object",
      sheet(
        "shadowOffset: { width: 2, height: 4 }, transform: [{ translateX: 3 }, { scale: 1.2 }]",
      ),
      "rawNumber",
      4,
    ),
    bad(
      "a style array",
      attribute("[styles.a, { width: 7 }, [{ height: 9 }]]"),
      "rawNumber",
      2,
    ),
    bad(
      "a conditional inside a style",
      attribute(
        "[styles.a, isOn ? { width: 7 } : { width: 0 }, isOff && { height: 9 }, x ?? { top: 3 }]",
      ),
      "rawNumber",
      3,
    ),
    bad(
      "a conditional value",
      sheet("padding: isWide ? 12 : space.md"),
      "rawNumber",
    ),
    bad(
      "an object spread inside a style",
      attribute("{ ...base, ...{ margin: 5 }, padding: 6 }"),
      "rawNumber",
      2,
    ),
    bad(
      "arithmetic with a number",
      sheet("width: space.md * 2 + 3"),
      "rawNumber",
      2,
    ),
    bad(
      "a number in a template's expression",
      attribute("{ width: `${12}%` }"),
      "rawNumber",
    ),
    bad("a number cast", sheet("width: 12 as number"), "rawNumber"),
    bad(
      "a style function's return",
      attribute("({ pressed }) => [styles.a, pressed && { opacity: 0.7 }]"),
      "rawNumber",
    ),
    bad(
      "a style function's block body",
      attribute(
        "({ pressed }) => { if (pressed) { return { opacity: 0.7 }; } return { opacity: 0.9 }; }",
      ),
      "rawNumber",
      2,
    ),
    {
      name: "themedStyles with an arrow",
      code: 'const useStyles = themedStyles((theme) => ({ a: { padding: 12, fontFamily: "Overpass", color: theme.colors.ink } }));',
      filename: COMPONENT,
      errors: [{ messageId: "rawNumber" }, { messageId: "rawFont" }],
    },
    bad(
      "themedStyles with a block",
      "const useStyles = themedStyles((theme) => { return StyleSheet.create ? { a: { gap: 6 } } : { a: { gap: theme.space.md } }; });",
      "rawNumber",
    ),
    bad(
      "a key in quotes",
      'const styles = StyleSheet.create({ "a": { "padding": 12 } });',
      "rawNumber",
    ),
    bad(
      "a computed key is not taken for an excepted one",
      "const styles = StyleSheet.create({ a: { [k]: 12 } });",
      "rawNumber",
    ),
    bad("in a screen", sheet("padding: 12"), "rawNumber", 1, SCREEN),
    bad("in a route", sheet("padding: 12"), "rawNumber", 1, ROUTE),
    bad("in the gallery", sheet("padding: 12"), "rawNumber", 1, GALLERY_FILE),
    bad(
      "import { PALETTES } in a component",
      'import { PALETTES } from "../theme/tokens";',
      "palettes",
    ),
    bad(
      "PALETTES imported under another name",
      'import { PALETTES as p } from "../theme/tokens";',
      "palettes",
    ),
    bad(
      "PALETTES re-exported",
      'export { PALETTES } from "../theme/tokens";',
      "palettes",
    ),
    bad(
      "PALETTES read from a namespace",
      'import * as tokens from "../theme/tokens";\nconst p = tokens.PALETTES;',
      "palettes",
    ),
    bad(
      "PALETTES destructured",
      'const { PALETTES } = require("../theme/tokens");',
      "palettes",
    ),
    bad(
      "PALETTES imported in a route",
      'import { PALETTES } from "../src/theme/tokens";',
      "palettes",
      1,
      ROUTE,
    ),
    bad(
      "a screen imports the gallery's scenes",
      'import { scenes } from "../gallery/scenes";',
      "gallery",
      1,
      SCREEN,
    ),
    bad(
      "a route imports the gallery's index",
      'import { boards } from "../src/gallery";',
      "gallery",
      1,
      ROUTE,
    ),
    bad(
      "a re-export of the gallery",
      'export * from "../gallery/scenes";',
      "gallery",
    ),
    bad(
      "a require of the gallery",
      'const g = require("../gallery/scenes");',
      "gallery",
    ),
    bad(
      "an import() of the gallery",
      'void import("../gallery/scenes");',
      "gallery",
    ),
    bad(
      "a type import of the gallery",
      'import type { Scene } from "../gallery/scenes";',
      "gallery",
    ),
    bad(
      "the theme imports the gallery",
      'import { scenes } from "../gallery/scenes";',
      "gallery",
      1,
      THEME_FILE,
    ),
    bad(
      "an import x = require() of the gallery",
      'import x = require("../gallery/scenes");',
      "gallery",
    ),
    bad(
      'an import("…") of the gallery in a type',
      'type T = import("../gallery/scenes").Scene;',
      "gallery",
    ),
    bad(
      "an export type of the gallery",
      'export type { Scene } from "../gallery/scenes";',
      "gallery",
    ),
    bad(
      "the gallery route imports a value of the gallery",
      'import { scenes } from "../src/gallery/scenes";',
      "galleryRoute",
      1,
      GALLERY_ROUTE,
    ),
    bad(
      "the gallery route imports a type and a value in one statement",
      'import { type Scene, scenes } from "../src/gallery/scenes";',
      "galleryRoute",
      1,
      GALLERY_ROUTE,
    ),
    bad(
      "the gallery route re-exports the gallery",
      'export { scenes } from "../src/gallery/scenes";\nexport * from "../src/gallery";',
      "galleryRoute",
      2,
      GALLERY_ROUTE,
    ),
    bad(
      "the gallery route loads the gallery by import()",
      'void import("../src/gallery");',
      "galleryRoute",
      1,
      GALLERY_ROUTE,
    ),
    bad(
      "the gallery route loads the gallery by import x = require()",
      'import g = require("../src/gallery");',
      "galleryRoute",
      1,
      GALLERY_ROUTE,
    ),
    bad(
      "a font built by concatenation",
      sheet('fontFamily: "Over" + x'),
      "rawFont",
    ),
    bad("half a token", sheet("width: space.md / 2"), "rawNumber"),
    bad("a mirror", sheet("transform: [{ scaleX: -1 }]"), "rawNumber"),
    bad(
      "a shadow and an elevation",
      sheet("elevation: 4, shadowOpacity: 0.2"),
      "rawNumber",
      2,
    ),
    bad(
      "a template wrapping a weight token",
      sheet("fontWeight: `${type.body.weight}`"),
      "rawFont",
    ),
    bad(
      "a filename with a lowercase drive letter",
      sheet("padding: 12"),
      "rawNumber",
      1,
      (COMPONENT[0] ?? "").toLowerCase() + COMPONENT.slice(1),
    ),
    bad(
      "a filename with forward slashes",
      sheet("padding: 12"),
      "rawNumber",
      1,
      COMPONENT.replaceAll("\\", "/"),
    ),
  ],
});

describe("mergeListeners", () => {
  it("runs every set's listener for a selector two sets share", () => {
    const calls: string[] = [];
    const merged = mergeListeners([
      { CallExpression: () => calls.push("a"), Literal: () => calls.push("l") },
      { CallExpression: () => calls.push("b") },
      {
        CallExpression: () => calls.push("c"),
        Identifier: () => calls.push("i"),
      },
    ]);
    expect(Object.keys(merged).sort()).toEqual([
      "CallExpression",
      "Identifier",
      "Literal",
    ]);
    const node = {} as never;
    merged.CallExpression?.(node);
    merged.Literal?.(node);
    merged.Identifier?.(node);
    expect(calls).toEqual(["a", "b", "c", "l", "i"]);
  });
});
