/**
 * A lint rule that keeps the app's look in its theme, `docs/CONVENTIONS.md`,
 * section 2: a style takes its sizes and faces from
 * `apps/mobile/src/theme/`, and only the theme reads the raw palettes.
 *
 * In `apps/mobile`, outside `apps/mobile/src/theme/` and test files, it fails:
 *
 * - a number other than 0 or 1 written as a value in a style, unless its key is
 *   one of `FREE_NUMBER_KEYS`;
 * - a string written for `fontFamily` or `fontWeight` in a style;
 * - an import of `PALETTES`.
 *
 * A style is the object handed to `StyleSheet.create` or `themedStyles`, or
 * the value of a JSX attribute named `style` or ending in `Style`. Inside one
 * the rule follows objects and arrays at any depth, spreads and the branches
 * of `? :`, `&&`, `||` and `??`, arithmetic, template expressions, `as` and
 * `satisfies`, and what a function written there returns. It stops at a
 * variable, a property read and a call: a number that arrives through one of
 * those is left to a reviewer, as is a number in any other prop.
 *
 * Everywhere in `apps/mobile` except test files, including the theme, it also
 * fails an import that resolves under `apps/mobile/src/gallery/` from a file
 * outside that folder: one value import would put the gallery's fixtures in
 * the built bundle. The gallery's route, `apps/mobile/app/gallery.tsx`, may
 * name it by `require()` and by the type-only forms, and by nothing else.
 *
 * Delegates: where the repository's root is, to `workspaces.js`.
 */

import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { ROOT } from "../workspaces.js";

const TEST_FILE = /\.test\.tsx?$/u;

const MOBILE = join(ROOT, "apps", "mobile");
const THEME = join(MOBILE, "src", "theme");
const GALLERY = join(MOBILE, "src", "gallery");
const GALLERY_ROUTE = join(MOBILE, "app", "gallery.tsx");

/** The style keys whose value is a proportion or an order, not a look value. */
const FREE_NUMBER_KEYS = new Set([
  "flex",
  "flexGrow",
  "flexShrink",
  "zIndex",
  "aspectRatio",
]);

/** The style keys whose string value is a face or a weight. */
const FONT_KEYS = new Set(["fontFamily", "fontWeight"]);

const ARITHMETIC = new Set(["+", "-", "*", "/", "%", "**"]);

/** The TypeScript nodes that wrap an expression without changing its value. */
const WRAPPERS = new Set([
  "TSAsExpression",
  "TSSatisfiesExpression",
  "TSNonNullExpression",
  "TSTypeAssertion",
]);

/**
 * Whether `path` is `folder` or inside it.
 *
 * @param {string} folder an absolute folder
 * @param {string} path an absolute path
 */
function isInside(folder, path) {
  const fromFolder = relative(folder, path);
  return !fromFolder.startsWith("..") && !isAbsolute(fromFolder);
}

/**
 * The name of a property's key when it is written plainly; otherwise null.
 *
 * @param {import("estree").Property} property
 * @returns {string | null}
 */
function keyName(property) {
  if (property.computed) {
    return null;
  }
  if (property.key.type === "Identifier") {
    return property.key.name;
  }
  if (
    property.key.type === "Literal" &&
    typeof property.key.value === "string"
  ) {
    return property.key.value;
  }
  return null;
}

/**
 * The text of a module specifier node: a string literal's value, or a template
 * literal's when it has no expressions; otherwise null.
 *
 * @param {import("estree").Node | null | undefined} node
 * @returns {string | null}
 */
function specifierText(node) {
  if (node?.type === "Literal" && typeof node.value === "string") {
    return node.value;
  }
  if (node?.type === "TemplateLiteral" && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? null;
  }
  return null;
}

/**
 * The expressions a function body returns, outside any function nested in it.
 *
 * @param {import("estree").Statement} statement
 * @returns {import("estree").Expression[]}
 */
function returned(statement) {
  switch (statement.type) {
    case "ReturnStatement":
      return statement.argument ? [statement.argument] : [];
    case "BlockStatement":
      return statement.body.flatMap((inner) => returned(inner));
    case "IfStatement":
      return [
        ...returned(statement.consequent),
        ...(statement.alternate ? returned(statement.alternate) : []),
      ];
    case "SwitchStatement":
      return statement.cases.flatMap((switchCase) =>
        switchCase.consequent.flatMap((inner) => returned(inner)),
      );
    case "TryStatement":
      return [
        ...returned(statement.block),
        ...(statement.handler ? returned(statement.handler.body) : []),
        ...(statement.finalizer ? returned(statement.finalizer) : []),
      ];
    default:
      return [];
  }
}

/**
 * @typedef {object} StyleFinding
 * @property {import("estree").Node} node the value as written
 * @property {"number" | "string"} kind
 * @property {number} [value] the number's value, for a number
 * @property {string | null} key the nearest property key, null when unknown
 */

/**
 * Hands each number and string written in a style value to `found`, following
 * the value into the expressions that pass it through.
 *
 * @param {import("estree").Node | null | undefined} node
 * @param {string | null} key the nearest property key, null when unknown
 * @param {(finding: StyleFinding) => void} found
 */
function walkStyle(node, key, found) {
  if (node === null || node === undefined) {
    return;
  }
  /** @param {import("estree").Node | null | undefined} inner */
  const walk = (inner, innerKey = key) => {
    walkStyle(inner, innerKey, found);
  };
  const wrapper =
    /** @type {{ type: string, expression?: import("estree").Node }} */ (
      /** @type {unknown} */ (node)
    );
  if (WRAPPERS.has(wrapper.type)) {
    walk(wrapper.expression);
    return;
  }
  switch (node.type) {
    case "ObjectExpression":
      for (const property of node.properties) {
        if (property.type === "SpreadElement") {
          walk(property.argument);
        } else {
          walk(property.value, keyName(property));
        }
      }
      return;
    case "ArrayExpression":
      for (const element of node.elements) {
        walk(element?.type === "SpreadElement" ? element.argument : element);
      }
      return;
    case "ConditionalExpression":
      walk(node.consequent);
      walk(node.alternate);
      return;
    case "LogicalExpression":
      walk(node.left);
      walk(node.right);
      return;
    case "BinaryExpression":
      if (ARITHMETIC.has(node.operator)) {
        walk(node.left);
        walk(node.right);
      }
      return;
    case "UnaryExpression":
      if (
        (node.operator === "-" || node.operator === "+") &&
        node.argument.type === "Literal" &&
        typeof node.argument.value === "number"
      ) {
        const { value } = node.argument;
        found({
          node,
          kind: "number",
          value: node.operator === "-" ? -value : value,
          key,
        });
      }
      return;
    case "TemplateLiteral":
      found({ node, kind: "string", key });
      node.expressions.forEach((expression) => {
        walk(expression);
      });
      return;
    case "Literal":
      if (typeof node.value === "number") {
        found({ node, kind: "number", value: node.value, key });
      } else if (typeof node.value === "string") {
        found({ node, kind: "string", key });
      }
      return;
    case "ArrowFunctionExpression":
    case "FunctionExpression":
      if (node.body.type === "BlockStatement") {
        returned(node.body).forEach((expression) => {
          walk(expression);
        });
      } else {
        walk(node.body);
      }
      return;
    default:
      return;
  }
}

/**
 * Whether a call hands its arguments to a style sheet: `StyleSheet.create` or
 * `themedStyles`.
 *
 * @param {import("estree").CallExpression} node
 */
function isStyleCall(node) {
  const { callee } = node;
  return (
    (callee.type === "Identifier" && callee.name === "themedStyles") ||
    (callee.type === "MemberExpression" &&
      !callee.computed &&
      callee.object.type === "Identifier" &&
      callee.object.name === "StyleSheet" &&
      callee.property.type === "Identifier" &&
      callee.property.name === "create")
  );
}

/**
 * The style expression of a JSX attribute named `style` or ending in `Style`;
 * otherwise null.
 *
 * @param {import("estree").Node & { name?: unknown, value?: unknown }} node
 * @returns {import("estree").Node | null}
 */
function styleAttributeValue(node) {
  const name = /** @type {{ type?: unknown, name?: unknown }} */ (
    node.name ?? {}
  );
  const value =
    /** @type {{ type?: unknown, expression?: import("estree").Node }} */ (
      node.value ?? {}
    );
  if (
    name.type === "JSXIdentifier" &&
    typeof name.name === "string" &&
    (name.name === "style" || name.name.endsWith("Style")) &&
    value.type === "JSXExpressionContainer"
  ) {
    return value.expression ?? null;
  }
  return null;
}

/**
 * Whether a name node, an identifier or a string, says `PALETTES`.
 *
 * @param {import("estree").Node} node
 */
function namesPalettes(node) {
  return (
    (node.type === "Identifier" && node.name === "PALETTES") ||
    (node.type === "Literal" && node.value === "PALETTES")
  );
}

/**
 * The handlers that report written numbers and font strings in styles.
 *
 * @param {import("eslint").Rule.RuleContext} context
 */
function styleHandlers(context) {
  /** @param {StyleFinding} finding */
  function report({ node, kind, value, key }) {
    if (kind === "string") {
      if (key !== null && FONT_KEYS.has(key)) {
        context.report({ node, messageId: "rawFont", data: { key } });
      }
      return;
    }
    if (value === 0 || value === 1) {
      return;
    }
    if (key !== null && FREE_NUMBER_KEYS.has(key)) {
      return;
    }
    context.report({
      node,
      messageId: "rawNumber",
      data: {
        value: context.sourceCode.getText(node),
        key: key ?? "(a key the rule cannot read)",
      },
    });
  }

  return {
    /** @param {import("estree").CallExpression} node */
    CallExpression(node) {
      if (!isStyleCall(node)) {
        return;
      }
      for (const argument of node.arguments) {
        walkStyle(
          argument.type === "SpreadElement" ? argument.argument : argument,
          null,
          report,
        );
      }
    },
    /** @param {import("estree").Node & { name?: unknown, value?: unknown }} node */
    JSXAttribute(node) {
      walkStyle(styleAttributeValue(node), null, report);
    },
  };
}
/**
 * Whether a node that names a module names it for its types only:
 * `import type`, `export type`, `import type x = require()`, or
 * `import("…")` in a type.
 *
 * @param {{ type: string, importKind?: unknown, exportKind?: unknown }} node
 */
function isTypeOnly(node) {
  return (
    node.type === "TSImportType" ||
    node.importKind === "type" ||
    node.exportKind === "type"
  );
}

/**
 * The handlers that report an import of the gallery from outside it. In the
 * gallery's route, which may load it, they report only a value import other
 * than `require()`.
 *
 * @param {import("eslint").Rule.RuleContext} context
 * @param {string} file the linted file's absolute path
 * @param {boolean} isRoute whether the file is the gallery's route
 */
function galleryHandlers(context, file, isRoute) {
  const messageId = isRoute ? "galleryRoute" : "gallery";

  /**
   * @param {import("estree").Node} node
   * @param {string | null} specifier
   * @param {boolean} isRouteForm whether the route may name the gallery so
   */
  function check(node, specifier, isRouteForm) {
    if (specifier === null || !specifier.startsWith(".")) {
      return;
    }
    if (isRoute && isRouteForm) {
      return;
    }
    if (isInside(GALLERY, resolve(dirname(file), specifier))) {
      context.report({ node, messageId, data: { specifier } });
    }
  }

  /** @param {import("estree").Node & { source?: import("estree").Node | null }} node */
  function checkSource(node) {
    check(node, specifierText(node.source), isTypeOnly(node));
  }

  return {
    ImportDeclaration: checkSource,
    ExportNamedDeclaration: checkSource,
    ExportAllDeclaration: checkSource,
    ImportExpression: checkSource,
    TSImportType: checkSource,
    /** @param {import("estree").Node & { expression?: import("estree").Node }} node */
    TSExternalModuleReference(node) {
      const declaration =
        /** @type {import("estree").Node & { importKind?: unknown }} */ (
          /** @type {{ parent?: unknown }} */ (node).parent ?? node
        );
      check(node, specifierText(node.expression), isTypeOnly(declaration));
    },
    /** @param {import("estree").CallExpression} node */
    CallExpression(node) {
      const [argument] = node.arguments;
      if (
        node.callee.type === "Identifier" &&
        node.callee.name === "require" &&
        node.arguments.length === 1 &&
        argument !== undefined &&
        argument.type !== "SpreadElement"
      ) {
        check(node, specifierText(argument), true);
      }
    },
  };
}

/**
 * A set of lint listeners by selector. Each takes the node its selector
 * matches, which this type does not say.
 *
 * @typedef {Record<string, (node: never) => void>} Listeners
 */

/**
 * Joins listener sets into one listener, calling, for a selector more than
 * one set has, each set's listener in the order the sets are given.
 *
 * @param {Listeners[]} sets
 * @returns {Listeners}
 */
export function mergeListeners(sets) {
  /** @type {Map<string, ((node: never) => void)[]>} */
  const bySelector = new Map();
  for (const set of sets) {
    for (const [selector, listener] of Object.entries(set)) {
      bySelector.set(selector, [...(bySelector.get(selector) ?? []), listener]);
    }
  }
  /** @type {Listeners} */
  const merged = {};
  for (const [selector, listeners] of bySelector) {
    merged[selector] = (/** @type {import("eslint").Rule.Node} */ node) => {
      for (const listener of listeners) {
        listener(/** @type {never} */ (node));
      }
    };
  }
  return merged;
}

/**
 * The handlers that report a read of `PALETTES`.
 *
 * @param {import("eslint").Rule.RuleContext} context
 */
function paletteHandlers(context) {
  /** @param {import("estree").Node} node */
  function report(node) {
    context.report({ node, messageId: "palettes" });
  }

  return {
    /** @param {import("estree").ImportSpecifier} node */
    ImportSpecifier(node) {
      if (namesPalettes(node.imported)) {
        report(node);
      }
    },
    /** @param {import("estree").ExportSpecifier} node */
    ExportSpecifier(node) {
      if (namesPalettes(node.local)) {
        report(node);
      }
    },
    /** @param {import("estree").MemberExpression} node */
    MemberExpression(node) {
      if (!node.computed && namesPalettes(node.property)) {
        report(node);
      }
    },
    /** @param {import("estree").ObjectPattern} node */
    ObjectPattern(node) {
      for (const property of node.properties) {
        if (
          property.type === "Property" &&
          !property.computed &&
          namesPalettes(property.key)
        ) {
          report(property);
        }
      }
    },
  };
}

/** @type {import("eslint").Rule.RuleModule} */
export const styleTokens = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Keep the app's sizes, faces and palettes in its theme, and the gallery out of the bundle.",
    },
    schema: [],
    messages: {
      rawNumber:
        "{{value}} is written for '{{key}}' in a style. A look value is a token from apps/mobile/src/theme/tokens.ts or a measure of the part's file in apps/mobile/src/theme/parts/; only 0 and 1 are written plainly, and flex, flexGrow, flexShrink, zIndex and aspectRatio take any number.",
      rawFont:
        "'{{key}}' is written as a string in a style. A face and a weight come from a type role in apps/mobile/src/theme/tokens.ts.",
      palettes:
        "PALETTES is read only inside apps/mobile/src/theme/. A component takes its colours from the theme it is given.",
      gallery:
        "'{{specifier}}' is in apps/mobile/src/gallery/, which only apps/mobile/app/gallery.tsx loads. A value import of it anywhere else puts the gallery's fixtures in the built bundle.",
      galleryRoute:
        "'{{specifier}}' is in apps/mobile/src/gallery/. This route loads it only by a require() inside its __DEV__ test, and names its types by import type: a value import here puts the gallery's fixtures in the built bundle.",
    },
  },
  create(context) {
    const file = context.filename;
    if (!isAbsolute(file) || !isInside(MOBILE, file) || TEST_FILE.test(file)) {
      return {};
    }
    const isTheme = isInside(THEME, file);
    const isRoute = relative(GALLERY_ROUTE, file) === "";
    const listeners = mergeListeners([
      ...(isTheme ? [] : [styleHandlers(context), paletteHandlers(context)]),
      ...(isInside(GALLERY, file)
        ? []
        : [galleryHandlers(context, file, isRoute)]),
    ]);
    return /** @type {import("eslint").Rule.RuleListener} */ (listeners);
  },
};
