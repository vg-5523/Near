/**
 * What every feature's protocol file is built from: the shape of a request and
 * of an event, the reply envelope, the codes every request may be refused with,
 * and the schemas for the values more than one feature carries.
 *
 * A request goes from the app to the server and is answered exactly once with a
 * `Reply`. An event goes from the server to the app and is not answered. Every
 * name, payload shape and code on the wire is spelled once, in a protocol file.
 * Absent values on the wire are `null`, never `undefined`, and wire types are
 * readonly.
 *
 * Extend: a feature declares its requests with `defineRequest` and its events
 * with `defineEvent` in its own file, named on one line of `index.ts`.
 */

import { z } from "zod";
import type { Position } from "../position.ts";

/**
 * The codes any request may be answered with, besides its own.
 *
 * `INVALID_PAYLOAD`: the payload did not match the request's schema.
 * `INTERNAL`: the server failed while handling it; the server's log has the cause.
 * `UNKNOWN_REQUEST`: the server has no request of that name, as when the app's
 * bundle is newer or older than the server.
 */
export const COMMON_CODES = [
  "INVALID_PAYLOAD",
  "INTERNAL",
  "UNKNOWN_REQUEST",
] as const;

/** A code any request may be answered with. */
export type CommonCode = (typeof COMMON_CODES)[number];

/**
 * The one answer to a request: its data, or the code it was refused with.
 *
 * A refusal is not an error. It carries a code from the protocol and never a
 * sentence: the app turns the code into words.
 */
export type Reply<Data, Code extends string> =
  | { readonly ok: true; readonly data: Data }
  | { readonly ok: false; readonly code: Code | CommonCode };

/**
 * A user id, in the characters and length the pattern below allows.
 *
 * The user id is a secret. It is never sent to another user and never printed
 * in a log.
 */
export const userIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/u);

/** A user id that has passed `userIdSchema`. */
export type UserId = z.output<typeof userIdSchema>;

/** A time on the wire, in epoch milliseconds: a whole number, zero or more. */
export const timeMsSchema = z.number().int().min(0);

/**
 * An id the server makes from its start time and a rising counter,
 * `<startMs>-<counter>`, as room ids and message ids are.
 */
export const serverCounterIdSchema = z
  .string()
  .regex(/^[0-9]{1,16}-[0-9]{1,15}$/u);

/** A position on the wire, in degrees, each coordinate finite and within the range below. */
export const positionSchema = z
  .object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  })
  .readonly() satisfies z.ZodType<Position>;

/**
 * A message the app sends and the server answers exactly once.
 *
 * `codes` lists the refusals of this request alone; `COMMON_CODES` apply to
 * every request as well.
 */
export interface RequestDefinition<
  Name extends string = string,
  Payload extends z.ZodType = z.ZodType,
  Data extends z.ZodType = z.ZodType,
  Code extends string = string,
> {
  readonly kind: "request";
  readonly name: Name;
  readonly payload: Payload;
  readonly data: Data;
  readonly codes: readonly Code[];
}

/** A message the server sends to one user's connection, unanswered. */
export interface EventDefinition<
  Name extends string = string,
  Payload extends z.ZodType = z.ZodType,
> {
  readonly kind: "event";
  readonly name: Name;
  readonly payload: Payload;
}

/** Declares a request: its name, the schema of its payload and of its reply's data, and its own refusal codes. */
export function defineRequest<
  const Name extends string,
  Payload extends z.ZodType,
  Data extends z.ZodType,
  const Code extends string = never,
>(definition: {
  readonly name: Name;
  readonly payload: Payload;
  readonly data: Data;
  readonly codes: readonly Code[];
}): RequestDefinition<Name, Payload, Data, Code> {
  return { kind: "request", ...definition };
}

/** Declares an event: its name and the schema of its payload. */
export function defineEvent<
  const Name extends string,
  Payload extends z.ZodType,
>(definition: {
  readonly name: Name;
  readonly payload: Payload;
}): EventDefinition<Name, Payload> {
  return { kind: "event", ...definition };
}

/** Any schema of the protocol's schema library. */
export type SchemaType = z.ZodType;

/** The value a schema yields once it has accepted a raw value. */
export type SchemaOutput<S extends z.ZodType> = z.output<S>;

/** What the sender of a request passes as its payload. */
export type PayloadIn<R extends RequestDefinition> = z.input<R["payload"]>;

/** What a request's handler receives, once the payload has been validated. */
export type PayloadOut<R extends RequestDefinition> = z.output<R["payload"]>;

/** The reply a request is answered with. */
export type ReplyTo<R extends RequestDefinition> = Reply<
  z.output<R["data"]>,
  R["codes"][number]
>;

/** The payload an event carries. */
export type EventPayloadOf<E extends EventDefinition> = z.output<E["payload"]>;

const replyEnvelopeSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), data: z.unknown() }),
  z.object({ ok: z.literal(false), code: z.string() }),
]);

/** The outcome of checking a payload against its schema. */
export type PayloadCheck<P> =
  { readonly ok: true; readonly payload: P } | { readonly ok: false };

/** Checks a raw payload against a schema, such as a request's `payload`. */
export function checkPayload<S extends z.ZodType>(
  schema: S,
  raw: unknown,
): PayloadCheck<SchemaOutput<S>> {
  const parsed = z.safeParse(schema, raw);
  return parsed.success ? { ok: true, payload: parsed.data } : { ok: false };
}

/**
 * Checks a reply against the request it answers: `data` against the request's
 * data schema, with undeclared keys stripped, and a refusal's code against the
 * request's own codes and `COMMON_CODES`. Returns `null` when it fails.
 *
 * The server checks each reply before sending it, and the app each reply it
 * receives, so a field nobody declared never reaches the wire and a code the app
 * does not know is never shown.
 */
export function checkReply<R extends RequestDefinition>(
  request: R,
  raw: unknown,
): ReplyTo<R> | null {
  const envelope = replyEnvelopeSchema.safeParse(raw);
  if (!envelope.success) {
    return null;
  }
  if (!envelope.data.ok) {
    const code = envelope.data.code;
    const isKnown =
      (COMMON_CODES as readonly string[]).includes(code) ||
      request.codes.includes(code);
    return isKnown ? { ok: false, code } : null;
  }
  const data = checkPayload(request.data, envelope.data.data);
  // The data has just passed this request's own data schema.
  return data.ok ? ({ ok: true, data: data.payload } as ReplyTo<R>) : null;
}
