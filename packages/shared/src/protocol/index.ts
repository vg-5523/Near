/**
 * The wire protocol between the app and the server, imported as
 * `@proximity/shared/protocol`.
 *
 * Every request and event a feature declares is exported from here, and the
 * registry types (`RequestName`, `EventName` and the rest) find them among these
 * exports by themselves.
 *
 * Extend: add a feature's protocol file, and one `export *` line for it below.
 */

export * from "./common.ts";
export * from "./lookup.ts";
export type * from "./registry.ts";
export * from "./privacy.ts";
export * from "./whoami.ts";

// The features, one line each.
export * from "./connection.ts";
export * from "./position.ts";
export * from "./rooms.ts";
export * from "./messages.ts";
export * from "./nicknames.ts";
export * from "./reach.ts";
export * from "./polls.ts";
export * from "./voice.ts";
export * from "./nearby.ts";
export * from "./pause.ts";
export * from "./silenced.ts";
export * from "./shout.ts";
export * from "./reactions.ts";
export * from "./waves.ts";
export * from "./pulse.ts";
export * from "./light.ts";
