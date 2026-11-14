/**
 * The handler index: every feature's handler file, one line each.
 *
 * Each handler file exports exactly one `Feature`. `all.ts` collects every
 * export of this file into the list the server is built with.
 *
 * Extend: add the feature's handler file, and one `export *` line for it below.
 */

export * from "./position.ts";
