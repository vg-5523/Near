/**
 * Tests of the `proximity/workspace-imports` lint rule, through ESLint's own
 * `RuleTester`: each import form, in an app, in the package, in a file outside
 * every workspace, and in a file outside the repository, with what must pass
 * beside what must fail.
 */

import { RuleTester } from "eslint";
import { join, resolve } from "node:path";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";
import { ROOT } from "../workspaces.js";
import { workspaceImports } from "./workspace-imports.js";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const APP = join(ROOT, "apps", "server", "src", "case.ts");
const PACKAGE = join(ROOT, "packages", "shared", "src", "case.ts");
const PACKAGE_TEST = join(ROOT, "packages", "shared", "src", "case.test.ts");
const PACKAGE_JS_TEST = join(ROOT, "packages", "shared", "src", "case.test.js");
const PACKAGE_TSX_TEST = join(
  ROOT,
  "packages",
  "shared",
  "src",
  "case.test.tsx",
);
const OUTSIDE_WORKSPACES = join(ROOT, "scripts", "case.ts");
const OUTSIDE_ROOT = resolve(ROOT, "..", "not-this-repository", "case.ts");

const OPTIONS = [{ packageAllowed: [], packageTestAllowed: ["vitest"] }];

/** Each import form the rule sees, as code that imports `specifier`. */
const FORMS: Readonly<Record<string, (specifier: string) => string>> = {
  "static import": (s) => `import { a } from "${s}";`,
  "named re-export": (s) => `export { a } from "${s}";`,
  "re-export of all": (s) => `export * from "${s}";`,
  "import() with a string": (s) => `void import("${s}");`,
  "import() with a template literal": (s) => `void import(\`${s}\`);`,
  'import("…") in a type': (s) => `type T = import("${s}").T;`,
  "import x = require()": (s) => `import x = require("${s}");`,
  "plain require()": (s) => `const x = require("${s}");`,
};

function eachForm(
  filename: string,
  specifier: string,
  messageId?: string,
): RuleTester.InvalidTestCase[] {
  return Object.entries(FORMS).map(([form, code]) => ({
    name: `${form} of ${specifier} in ${filename.slice(ROOT.length + 1)}`,
    code: code(specifier),
    filename,
    options: OPTIONS,
    errors: messageId === undefined ? [] : [{ messageId }],
  }));
}

function valid(
  filename: string,
  specifier: string,
): RuleTester.ValidTestCase[] {
  return eachForm(filename, specifier).map(({ name, code, options }) => ({
    name,
    code,
    filename,
    options,
  }));
}

const tester = new RuleTester({
  languageOptions: { parser: tseslint.parser },
});

tester.run("workspace-imports", workspaceImports, {
  valid: [
    ...valid(APP, "@proximity/shared"),
    ...valid(APP, "@proximity/shared/sub"),
    ...valid(APP, "./other.ts"),
    ...valid(APP, "socket.io"),
    ...valid(PACKAGE, "./position.ts"),
    ...valid(PACKAGE_TEST, "vitest"),
    ...valid(PACKAGE_TSX_TEST, "vitest"),
    ...valid(OUTSIDE_WORKSPACES, "../workspaces.js"),
    ...valid(OUTSIDE_WORKSPACES, "node:fs"),
    ...valid(OUTSIDE_WORKSPACES, "@proximity/server"),
    {
      name: "a template literal with an expression is not a literal specifier",
      code: "const x = 'a'; void import(`@proximity/mobile/${x}`);",
      filename: APP,
      options: OPTIONS,
    },
  ],
  invalid: [
    ...eachForm(APP, "@proximity/mobile", "otherApp"),
    ...eachForm(APP, "../../mobile/src/index.ts", "leavesWorkspace"),
    ...eachForm(APP, "./missing.js", "missingScriptFile"),
    ...eachForm(APP, "/assets/logo.png", "absoluteSpecifier"),
    ...eachForm(PACKAGE, "react", "packageImport"),
    ...eachForm(PACKAGE, "node:fs", "packageImport"),
    ...eachForm(PACKAGE, "vitest", "packageImport"),
    ...eachForm(PACKAGE, "./position.js", "missingScriptFile"),
    ...eachForm(PACKAGE_JS_TEST, "vitest", "packageImport"),
    ...eachForm(OUTSIDE_WORKSPACES, "./missing.mjs", "missingScriptFile"),
    ...eachForm(OUTSIDE_WORKSPACES, "../lint/missing.cjs", "missingScriptFile"),
    ...eachForm(APP, "./missing.jsx", "missingScriptFile"),
    ...eachForm(OUTSIDE_WORKSPACES, "/etc/config.js", "absoluteSpecifier"),
    {
      name: "a file outside the repository root is reported, not skipped",
      code: `import { a } from "./x.ts";`,
      filename: OUTSIDE_ROOT,
      options: OPTIONS,
      errors: [{ messageId: "outsideRoot" }],
    },
  ],
});
