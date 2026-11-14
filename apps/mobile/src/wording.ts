/**
 * Every sentence a person reads in the app, each under a typed code.
 *
 * The server never sends a sentence: it sends codes, and this module turns them
 * into words. A screen writes `say("connection.offline")`, never a sentence of
 * its own, so all wording can be read and changed here.
 *
 * Times and positions are written here too, by `format.ts`, since how a number
 * reads is wording.
 *
 * Owns: the app's wording.
 *
 * Extend: add a code and its sentence to `SENTENCES`. A sentence that takes
 * values is a function of them.
 */

import type { Position } from "@proximity/shared";
import type { Whoami } from "@proximity/shared/protocol";
import type { AddressParams } from "./lib/addressParams";
import { formatPosition, formatTime } from "./lib/format";
import type { MadeUpPosition } from "./lib/positionSource";

const SENTENCES = {
  "app.loading": () => "Starting…",
  "app.crashed": () => "Something in the app failed. The details are below.",
  "app.retry": () => "Try again",

  "connection.connected": () => "Connected to the server.",
  "connection.reconnecting": () => "Connecting to the server…",
  "connection.offline": () =>
    "No connection to the server. The app keeps trying.",
  "connection.replaced": () =>
    "This user is open somewhere else, in another tab or on another device. Reload the app to use it here.",
  "connection.stopped": () =>
    "The server closed the connection. Reload the app to connect again.",
  "connection.notConfigured": () =>
    "The app does not know where its server is.",

  "notConfigured.NO_PORT": () => "No server port was given to the app.",
  "notConfigured.BAD_PORT": () =>
    "The server port given to the app is not valid.",
  "notConfigured.NO_HOST": () =>
    "The app could not tell which machine it was loaded from.",
  "notConfigured.BAD_URL": () =>
    "The server address given to the app is not a web address.",

  "override.on": (values: {
    position: Position;
    source: "address" | "saved";
  }) =>
    `Made-up position in use (${values.source === "address" ? "from the page address" : "saved on this device"}): ${formatPosition(values.position)}`,

  "reference.title": () => "Proximity chat",
  "reference.report": () => "Report my position",
  "reference.reporting": () => "Reporting…",
  "reference.idle": () => "Nothing reported yet.",
  "reference.debug": () => "Debug",

  "report.acknowledged": (values: { receivedAtMs: number }) =>
    `The server received the position at ${formatTime(values.receivedAtMs)}.`,
  "report.refused.INVALID_PAYLOAD": () =>
    "The server refused the position as malformed.",
  "report.refused.INTERNAL": () =>
    "The server failed while handling the position.",
  "report.refused.UNKNOWN_REQUEST": () =>
    "The server does not know this request: the app and the server are different versions.",
  "report.notDelivered": () =>
    "The server did not answer in time. It may or may not have received the position.",
  "report.permissionRefused": () =>
    "Location permission was refused, so there is no position to report. Set a made-up position on the debug screen.",
  "report.unavailable": () =>
    "The device could not find its position. Try again, or set a made-up position on the debug screen.",
  "report.notConfigured": () =>
    "There is no server to report to: the app does not know where its server is.",

  "debug.title": () => "Debug",
  "debug.section.bundle": () => "This bundle",
  "debug.section.server": () => "The server",
  "debug.section.user": () => "This user",
  "debug.section.position": () => "Position",
  "debug.worktree": () => "Worktree",
  "debug.slot": () => "Slot",
  "debug.branch": () => "Branch",
  "debug.serverAddress": () => "Server address",
  "debug.addressSource": () => "Address from",
  "debug.hostProperty": () => "Host read from",
  "debug.hostRaw": () => "Host value",
  "debug.whoami": () => "Server says",
  "debug.whoamiLoading": () => "Asking the server…",
  "debug.whoamiFailed": () => "The server did not answer.",
  "debug.lastWelcome": () => "Last welcome",
  "debug.connection": () => "Connection",
  "debug.userId": () => "User id",
  "debug.userIdSource": () => "User id from",
  "debug.positionSource": () => "Position in use",
  "debug.addressParams": () => "Page address gave",
  "debug.addressIgnored": () => "Ignored",
  "debug.savedPosition": () => "Saved made-up position",
  "debug.lat": () => "Latitude",
  "debug.lng": () => "Longitude",
  "debug.save": () => "Save made-up position",
  "debug.clear": () => "Clear saved position",
  "debug.invalidPosition": () =>
    "Latitude must be from -90 to 90 and longitude from -180 to 180.",
  "debug.saveFailed": () =>
    "The position is in use but could not be stored on this device.",
  "debug.clearFailed": () =>
    "The saved position is no longer used but could not be removed from this device.",
  "debug.back": () => "Back",
  "debug.whoamiAnswer": (whoami: Whoami) =>
    `worktree ${whoami.worktree ?? "unknown"}, slot ${whoami.slot === null ? "none" : String(whoami.slot)}, branch ${whoami.branch ?? "unknown"}, commit ${whoami.commit?.slice(0, 12) ?? "unknown"}${whoami.isDirty === true ? " with uncommitted changes" : ""}, process ${String(whoami.pid)}, started ${formatTime(whoami.startedAtMs)}`,
  "debug.welcomeAt": (values: { serverTimeMs: number; receivedAtMs: number }) =>
    `${formatTime(values.receivedAtMs)} (server time ${formatTime(values.serverTimeMs)})`,
  "debug.positionInUse": (values: { madeUp: MadeUpPosition | null }) =>
    values.madeUp === null
      ? "the device's own position"
      : `made up, ${values.madeUp.source === "address" ? "from the page address" : "saved on this device"}: ${formatPosition(values.madeUp.position)}`,
  "debug.addressParamsValue": (params: AddressParams) =>
    params.userId === null && params.position === null
      ? "nothing"
      : [
          params.userId === null ? null : `user ${params.userId}`,
          params.position === null
            ? null
            : `position ${formatPosition(params.position)}`,
        ]
          .filter((part) => part !== null)
          .join(", "),
  "debug.ignoredValue": (params: AddressParams) =>
    params.ignored
      .map(
        (item) =>
          `${item.name}=${item.value} (${item.reason === "INVALID" ? "not valid" : "given without the other coordinate"})`,
      )
      .join(", "),
  "debug.positionValue": (values: { position: Position }) =>
    formatPosition(values.position),
  "debug.none": () => "none",

  "source.address": () => "the page address",
  "source.stored": () => "stored on this device",
  "source.new": () => "made on this launch",
  "source.EXPO_PUBLIC_SERVER_URL": () => "EXPO_PUBLIC_SERVER_URL",
  "source.bundleHost": () => "the machine the app was loaded from",
} satisfies Record<string, (values: never) => string>;

/** The code of a sentence. */
export type WordingCode = keyof typeof SENTENCES;

type ValuesOf<C extends WordingCode> = Parameters<(typeof SENTENCES)[C]>;

/** The sentence for `code`, with its values filled in. */
export function say<C extends WordingCode>(
  code: C,
  ...values: ValuesOf<C>
): string {
  const sentence = SENTENCES[code] as (...args: ValuesOf<C>) => string;
  return sentence(...values);
}
