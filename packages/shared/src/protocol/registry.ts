/**
 * Types that look up a request or an event by its wire name, so that a sender
 * writes `request("position:report", payload)` and gets the payload and reply
 * types of that request.
 *
 * It holds types only. They are computed from every value `index.ts` exports,
 * so a feature added there is found here with no other edit.
 */

import type * as protocol from "./index.ts";
import type {
  EventDefinition,
  EventPayloadOf,
  PayloadIn,
  PayloadOut,
  ReplyTo,
  RequestDefinition,
} from "./common.ts";

type Exported = (typeof protocol)[keyof typeof protocol];

/** Every request the protocol declares. */
export type AnyRequest = Extract<Exported, RequestDefinition>;

/** Every event the protocol declares. */
export type AnyEvent = Extract<Exported, EventDefinition>;

/** The wire name of any request. */
export type RequestName = AnyRequest["name"];

/** The wire name of any event. */
export type EventName = AnyEvent["name"];

/** The request declared with this name. */
export type RequestNamed<N extends RequestName> = Extract<
  AnyRequest,
  { readonly name: N }
>;

/** The event declared with this name. */
export type EventNamed<N extends EventName> = Extract<
  AnyEvent,
  { readonly name: N }
>;

/** What the sender of the request with this name passes. */
export type RequestPayload<N extends RequestName> = PayloadIn<RequestNamed<N>>;

/** What the handler of the request with this name receives. */
export type HandledPayload<N extends RequestName> = PayloadOut<RequestNamed<N>>;

/** The reply to the request with this name. */
export type RequestReply<N extends RequestName> = ReplyTo<RequestNamed<N>>;

/** The payload of the event with this name. */
export type EventPayload<N extends EventName> = EventPayloadOf<EventNamed<N>>;
