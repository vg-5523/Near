/**
 * Field names that carry a secret, a user's position or a message's text, and
 * that every logging module drops wherever they appear, at any depth.
 *
 * The drop is a second guard. The rule itself is that a log line never carries
 * any of these; the list keeps one slip from printing one.
 *
 * Extend: a feature whose payload carries a new private field adds its name here.
 */

/** Field names no log line prints. */
export const NEVER_LOGGED_FIELDS: ReadonlySet<string> = new Set([
  "userId",
  "position",
  "lat",
  "lng",
  "text",
  "nickname",
  "auth",
  "token",
]);
