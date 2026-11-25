/**
 * DIAG(web-session): on a phone there is no page navigation to read. React
 * Native's `performance.getEntriesByType` warns for a "navigation" entry, so
 * nothing is called. The web build loads `navigationType.web.ts` in its place.
 *
 * Import it as `./navigationType`, with no extension and no suffix.
 */

/** On a phone, none: nothing is read. */
export function browserNavigationType(): string | null {
  return null;
}
