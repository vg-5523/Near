/**
 * Which client a request or a socket comes from, as the key the limits count
 * by: the client's address, folded so that one client cannot pose as many.
 *
 * Behind a proxy that names the client in a header (`CLIENT_ADDRESS_HEADER`),
 * the socket's own address is the proxy's, so the header is read; anywhere
 * else the header is never read, since any client can write one. A header that
 * is missing, repeated, a list, or not one address falls back to the socket's
 * address, so a client cannot choose its own key by writing an odd header: at
 * most it joins the proxy's key, whose budget only such clients share.
 *
 * An IPv6 address is folded to its first 64 bits, the block one home or one
 * phone is normally given, so one client cannot pose as many by walking its
 * own block. An IPv4 address written as IPv6 (`::ffff:1.2.3.4`) is the IPv4
 * address.
 *
 * Invariants: a key is held in memory by the limits and nowhere else: never
 * logged, never sent to a client. `addressTag` is what a log line may carry.
 */

import { createHash } from "node:crypto";
import { isIPv4, isIPv6 } from "node:net";

/** The headers a proxy may name the client in, as `CLIENT_ADDRESS_HEADER` takes them. */
export const CLIENT_ADDRESS_HEADERS = ["x-real-ip"] as const;

/** A header that names the client behind a proxy. */
export type ClientAddressHeader = (typeof CLIENT_ADDRESS_HEADERS)[number];

/** The key of a socket or request whose address cannot be read at all. */
export const UNKNOWN_ADDRESS_KEY = "unknown";

/** The headers of a request, as Node gives them. */
export type RequestHeaders = Readonly<
  Record<string, string | readonly string[] | undefined>
>;

/** The 16-bit groups of an IPv6 address, all eight; `null` when it is not one. */
function ipv6Groups(address: string): number[] | null {
  if (!isIPv6(address)) {
    return null;
  }
  // A zone (`fe80::1%eth0`) names the interface, not the address.
  let text = address.split("%")[0] ?? address;
  const lastColon = text.lastIndexOf(":");
  const tail = text.slice(lastColon + 1);
  if (isIPv4(tail)) {
    const [a = 0, b = 0, c = 0, d = 0] = tail.split(".").map(Number);
    text = `${text.slice(0, lastColon + 1)}${(a * 256 + b).toString(16)}:${(c * 256 + d).toString(16)}`;
  }
  const halves = text.split("::");
  const parse = (part: string | undefined): number[] =>
    part === undefined || part === ""
      ? []
      : part.split(":").map((group) => Number.parseInt(group, 16));
  const head = parse(halves[0]);
  const rest = parse(halves[1]);
  const fill = halves.length > 1 ? 8 - head.length - rest.length : 0;
  const groups = [
    ...head,
    ...Array.from({ length: Math.max(0, fill) }, () => 0),
    ...rest,
  ];
  return groups.length === 8 ? groups : null;
}

/**
 * The key one address is counted under: `4:<address>` for IPv4, `6:<first 64
 * bits>` for IPv6. Returns `null` when `address` is not one address.
 */
export function addressKeyOf(address: string): string | null {
  const trimmed = address.trim();
  if (isIPv4(trimmed)) {
    return `4:${trimmed}`;
  }
  const groups = ipv6Groups(trimmed);
  if (groups === null) {
    return null;
  }
  const [g0 = 0, g1 = 0, g2 = 0, g3 = 0, g4 = 0, g5 = 0, g6 = 0, g7 = 0] =
    groups;
  const isMapped =
    g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0xffff;
  if (isMapped) {
    return `4:${String(g6 >> 8)}.${String(g6 & 255)}.${String(g7 >> 8)}.${String(g7 & 255)}`;
  }
  return `6:${[g0, g1, g2, g3].map((group) => group.toString(16)).join(":")}`;
}

/**
 * The key a socket or request is counted under: the proxy's header when
 * `header` names one and it holds exactly one address, and otherwise the
 * socket's own address; `UNKNOWN_ADDRESS_KEY` when neither can be read.
 */
export function clientKeyOf(input: {
  readonly header: ClientAddressHeader | null;
  readonly headers: RequestHeaders;
  readonly socketAddress: string | undefined;
}): string {
  if (input.header !== null) {
    const value = input.headers[input.header];
    if (typeof value === "string" && !value.includes(",")) {
      const key = addressKeyOf(value);
      if (key !== null) {
        return key;
      }
    }
  }
  const own =
    input.socketAddress === undefined
      ? null
      : addressKeyOf(input.socketAddress);
  return own ?? UNKNOWN_ADDRESS_KEY;
}

/** How many hexadecimal characters of the hash a tag keeps. */
const TAG_LENGTH = 8;

/**
 * Makes the tag a log line may carry for a key: a short hash salted with
 * `salt`, which the server draws as it starts, so a tag tells two clients apart
 * within one run and names nobody across runs.
 */
export function addressTagger(salt: string): (key: string) => string {
  return (key) =>
    createHash("sha256")
      .update(`${salt}/${key}`)
      .digest("hex")
      .slice(0, TAG_LENGTH);
}
