/**
 * Who the dev services are served to: this machine only, or the network at one
 * address of this machine that a phone can reach, and how that address is
 * chosen.
 *
 * A wrong address is silent: the tools prove the services from this machine,
 * where every one of its own addresses answers, and a phone given an address
 * on a VPN or a virtual switch shows only an error. So an address is either
 * given by a person and checked to be this machine's, or chosen by the rule in
 * `chooseNetworkReach`, and never guessed between two.
 *
 * Owns: the address rule and the patterns that mark an adapter as a VPN's or a
 * virtual one.
 */

import { isIPv4 } from "node:net";
import type { networkInterfaces } from "node:os";
import { ToolError } from "./git.ts";

/**
 * Who the services are served to. `machine`: bound to `127.0.0.1`, reachable
 * from this machine and from an Android emulator on it. `network`: bound to
 * every interface, and announced at `address`, the IPv4 address of `adapter`.
 */
export type Reach =
  | { readonly kind: "machine" }
  | {
      readonly kind: "network";
      readonly address: string;
      readonly adapter: string;
      /** How the address was chosen, in one sentence. */
      readonly why: string;
    };

/** This machine only. */
export const MACHINE_REACH: Reach = { kind: "machine" };

/** The interfaces as `os.networkInterfaces` returns them. */
export type Interfaces = ReturnType<typeof networkInterfaces>;

/**
 * Adapter names that mark a VPN, a tunnel or a virtual switch, whose address a
 * phone on the room's network cannot reach. Matched against the adapter's
 * name, case-insensitively.
 */
const NOT_A_ROOM_NETWORK = [
  /vpn/iu,
  /\btap\b|tap-/iu,
  /\btun\b/iu,
  /wireguard|\bwg\d/iu,
  /tailscale|zerotier|nordlynx|mullvad|proton|openvpn/iu,
  /hotspot\s*shield/iu,
  /anyconnect|cisco|fortinet|forticlient|globalprotect|pangp|juniper|pulse/iu,
  /vethernet|hyper-v|wsl|docker|virtualbox|vmware|vmnet|\bvbox/iu,
  /bluetooth/iu,
  /loopback/iu,
];

/** One IPv4 address of this machine and the adapter that has it. */
interface Candidate {
  readonly adapter: string;
  readonly address: string;
  readonly internal: boolean;
}

function ipv4Addresses(interfaces: Interfaces): Candidate[] {
  const found: Candidate[] = [];
  for (const [adapter, addresses] of Object.entries(interfaces)) {
    for (const address of addresses ?? []) {
      if (address.family === "IPv4") {
        found.push({
          adapter,
          address: address.address,
          internal: address.internal,
        });
      }
    }
  }
  return found;
}

function octets(address: string): readonly number[] {
  return address.split(".").map(Number);
}

/** Whether `address` is in a range kept for private networks (RFC 1918). */
export function isPrivateIPv4(address: string): boolean {
  const [a, b] = octets(address);
  return (
    a === 10 ||
    (a === 172 && b !== undefined && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

function isLoopback(address: string): boolean {
  return octets(address)[0] === 127;
}

function isLinkLocal(address: string): boolean {
  const [a, b] = octets(address);
  return a === 169 && b === 254;
}

/** Why the rule passes over a candidate, or null when it is one the rule takes. */
function whySkipped(candidate: Candidate): string | null {
  if (candidate.internal || isLoopback(candidate.address)) {
    return "this machine's loopback, which a phone cannot reach";
  }
  if (isLinkLocal(candidate.address)) {
    return "a link-local address, given when the adapter found no network";
  }
  if (NOT_A_ROOM_NETWORK.some((pattern) => pattern.test(candidate.adapter))) {
    return "its adapter's name marks a VPN, a tunnel or a virtual adapter";
  }
  if (!isPrivateIPv4(candidate.address)) {
    return "not in a private range (10.x, 172.16-31.x, 192.168.x), which a home, office or hotspot network gives";
  }
  return null;
}

function listing(candidates: readonly Candidate[]): string {
  return candidates
    .map(({ adapter, address }) => `${address} (${adapter})`)
    .join(", ");
}

/**
 * The address to serve phones at: the one given, checked to be this machine's,
 * or else the only one the rule takes.
 *
 * The rule: an IPv4 address that is not loopback or link-local, is in a
 * private range, and whose adapter's name does not mark a VPN, a tunnel or a
 * virtual adapter. Exactly one such address is chosen; none, or more than one,
 * is refused, with every address listed and why.
 *
 * @throws ToolError when the given address is not an IPv4 address of this
 *   machine, is its loopback, or when the rule finds none or several.
 */
export function chooseNetworkReach(
  requested: string | null,
  interfaces: Interfaces,
): Reach {
  const all = ipv4Addresses(interfaces);
  if (requested !== null) {
    if (!isIPv4(requested)) {
      throw new ToolError(
        `--address ${requested} is not an IPv4 address. Give one of this machine's: ${listing(all)}. Nothing was started.`,
      );
    }
    const match = all.find(({ address }) => address === requested);
    if (match === undefined) {
      throw new ToolError(
        `--address ${requested} is not an address of this machine, so a phone sent there would reach another machine or none. This machine's IPv4 addresses are: ${listing(all)}. Nothing was started.`,
      );
    }
    if (match.internal || isLoopback(match.address)) {
      throw new ToolError(
        `--address ${requested} is this machine's loopback, which a phone cannot reach. Give the address of the adapter on the phone's network. Nothing was started.`,
      );
    }
    return {
      kind: "network",
      address: match.address,
      adapter: match.adapter,
      why: "given with --address",
    };
  }
  const taken = all.filter((candidate) => whySkipped(candidate) === null);
  const skipped = all
    .filter((candidate) => whySkipped(candidate) !== null)
    .map(
      (candidate) =>
        `${candidate.address} (${candidate.adapter}): ${whySkipped(candidate) ?? ""}`,
    );
  const skippedText =
    skipped.length === 0 ? "" : ` Passed over: ${skipped.join("; ")}.`;
  const [only, ...others] = taken;
  if (only === undefined) {
    throw new ToolError(
      `No address of this machine is one a phone on the same network could reach.${skippedText} Join the phone's network (Wi-Fi or Ethernet to the same router), or give an address with --address <ip>. Nothing was started.`,
    );
  }
  if (others.length > 0) {
    throw new ToolError(
      `This machine has more than one address a phone could reach: ${listing(taken)}. Choose the one on the phone's network with --address <ip>.${skippedText} Nothing was started.`,
    );
  }
  return {
    kind: "network",
    address: only.address,
    adapter: only.adapter,
    why: `chosen by the rule: the only private IPv4 address on an adapter that is not a VPN's or a virtual one${skipped.length === 0 ? "" : `; passed over ${String(skipped.length)} other${skipped.length === 1 ? "" : "s"}`}`,
  };
}
