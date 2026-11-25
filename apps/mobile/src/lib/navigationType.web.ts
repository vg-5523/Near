/**
 * DIAG(web-session): the browser's own navigation type for this page
 * (`navigate`, `reload`, `back_forward`), for the session record.
 *
 * Import it as `./navigationType`: the phone loads `navigationType.native.ts`,
 * which reads nothing, since React Native's `performance` has
 * `getEntriesByType` and warns for any type but `mark` and `measure`.
 */

/** The browser's navigation type for this page; `null` where there is none or it cannot be read. */
export function browserNavigationType(): string | null {
  try {
    if (
      typeof performance === "undefined" ||
      typeof performance.getEntriesByType !== "function"
    ) {
      return null;
    }
    const entry: unknown = performance.getEntriesByType("navigation")[0];
    if (typeof entry !== "object" || entry === null || !("type" in entry)) {
      return null;
    }
    return typeof entry.type === "string" ? entry.type : null;
  } catch {
    return null;
  }
}
