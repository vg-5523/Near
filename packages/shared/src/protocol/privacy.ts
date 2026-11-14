/**
 * Field names that carry a secret, a user's position or a message's text, and
 * that every logging module drops wherever they appear, at any depth and in any
 * letter case.
 *
 * The drop is a second guard. The rule itself is that a log line never carries
 * any of these; the list keeps one slip from printing one.
 *
 * Extend: a feature whose payload carries a new private field adds its name to
 * `NEVER_LOGGED_FIELDS`, in lower case.
 */

/** Field names no log line prints, in lower case. */
export const NEVER_LOGGED_FIELDS: ReadonlySet<string> = new Set([
  "userid",
  "position",
  "lat",
  "lng",
  "text",
  "nickname",
  "auth",
  "token",
]);

/** Whether a field of this name is dropped from every log line, whatever its letter case. */
export function isNeverLogged(fieldName: string): boolean {
  return NEVER_LOGGED_FIELDS.has(fieldName.toLowerCase());
}
