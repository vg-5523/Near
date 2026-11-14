/**
 * Finds a request or an event by its wire name at run time, among everything
 * `index.ts` exports.
 *
 * The server uses it to check every event it sends, and the app and the test
 * client to check every reply and event they receive.
 *
 * Lifecycle: `index.ts` imports this module and this module reads `index.ts`'s
 * exports, so the lists are built on the first lookup, once every protocol file
 * has loaded, never while the modules are still loading.
 */

import { type EventDefinition, type RequestDefinition } from "./common.ts";
import * as protocol from "./index.ts";

let requests: ReadonlyMap<string, RequestDefinition> | null = null;
let events: ReadonlyMap<string, EventDefinition> | null = null;

function isDefinition(value: unknown): value is { readonly kind: unknown } {
  return typeof value === "object" && value !== null && "kind" in value;
}

function build(): void {
  const requestMap = new Map<string, RequestDefinition>();
  const eventMap = new Map<string, EventDefinition>();
  const exported: readonly unknown[] = Object.values(protocol);
  for (const value of exported) {
    if (!isDefinition(value)) {
      continue;
    }
    // A protocol definition is made only by `defineRequest` or `defineEvent`, whose `kind` says which.
    if (value.kind === "request") {
      const request = value as RequestDefinition;
      requestMap.set(request.name, request);
    } else if (value.kind === "event") {
      const event = value as EventDefinition;
      eventMap.set(event.name, event);
    }
  }
  requests = requestMap;
  events = eventMap;
}

/** The request declared with this name. Returns `null` when the protocol declares none. */
export function findRequest(name: string): RequestDefinition | null {
  if (requests === null) {
    build();
  }
  return requests?.get(name) ?? null;
}

/** The event declared with this name. Returns `null` when the protocol declares none. */
export function findEvent(name: string): EventDefinition | null {
  if (events === null) {
    build();
  }
  return events?.get(name) ?? null;
}
