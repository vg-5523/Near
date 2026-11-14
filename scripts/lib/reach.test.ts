/**
 * Tests of choosing the address phones are served at, against made-up
 * adapters.
 */

import { describe, expect, it } from "vitest";
import { ToolError } from "./git.ts";
import { chooseNetworkReach, isPrivateIPv4, type Interfaces } from "./reach.ts";

function ipv4(address: string, internal = false) {
  return {
    address,
    family: "IPv4" as const,
    internal,
    netmask: "255.255.255.0",
    mac: "00:00:00:00:00:00",
    cidr: null,
  };
}

const LOOPBACK = { "Loopback Pseudo-Interface 1": [ipv4("127.0.0.1", true)] };

describe("the address phones are served at", () => {
  it("takes the only private address on an adapter that is not a VPN's, and says why", () => {
    const interfaces: Interfaces = {
      ...LOOPBACK,
      Ethernet: [ipv4("192.168.1.87")],
      "HotspotShield Network Adapter": [ipv4("10.8.0.2")],
      "vEthernet (FSE HostVnic)": [ipv4("172.20.16.1")],
    };
    const reach = chooseNetworkReach(null, interfaces);
    expect(reach).toMatchObject({
      kind: "network",
      address: "192.168.1.87",
      adapter: "Ethernet",
    });
    expect(reach.kind === "network" ? reach.why : "").toMatch(
      /chosen by the rule.*passed over 3 others/u,
    );
  });

  it("refuses when no address is one a phone could reach, listing each and why", () => {
    const interfaces: Interfaces = {
      ...LOOPBACK,
      "HotspotShield Network Adapter": [ipv4("10.8.0.2")],
      Ethernet: [ipv4("169.254.10.3")],
    };
    expect(() => chooseNetworkReach(null, interfaces)).toThrow(
      /No address of this machine is one a phone on the same network could reach\. Passed over: 127\.0\.0\.1 .*loopback.*10\.8\.0\.2 \(HotspotShield Network Adapter\): its adapter's name marks a VPN.*169\.254\.10\.3 \(Ethernet\): a link-local address.*--address <ip>\. Nothing was started\./u,
    );
  });

  it("refuses to guess between two addresses a phone could reach", () => {
    const interfaces: Interfaces = {
      ...LOOPBACK,
      Ethernet: [ipv4("192.168.1.87")],
      "Wi-Fi": [ipv4("10.0.0.14")],
    };
    expect(() => chooseNetworkReach(null, interfaces)).toThrow(
      /more than one address a phone could reach: 192\.168\.1\.87 \(Ethernet\), 10\.0\.0\.14 \(Wi-Fi\)\. Choose the one on the phone's network with --address <ip>\./u,
    );
  });

  it("passes over an address outside the private ranges", () => {
    const interfaces: Interfaces = {
      ...LOOPBACK,
      Ethernet: [ipv4("100.72.1.9")],
    };
    expect(() => chooseNetworkReach(null, interfaces)).toThrow(
      /100\.72\.1\.9 \(Ethernet\): not in a private range/u,
    );
  });

  it("takes an address given by a person when it is this machine's, VPN or not", () => {
    const interfaces: Interfaces = {
      ...LOOPBACK,
      Ethernet: [ipv4("192.168.1.87")],
      "Wi-Fi": [ipv4("10.0.0.14")],
    };
    expect(chooseNetworkReach("10.0.0.14", interfaces)).toEqual({
      kind: "network",
      address: "10.0.0.14",
      adapter: "Wi-Fi",
      why: "given with --address",
    });
  });

  it("refuses a given address that is not this machine's", () => {
    const interfaces: Interfaces = {
      ...LOOPBACK,
      Ethernet: [ipv4("192.168.1.87")],
    };
    expect(() => chooseNetworkReach("192.168.1.20", interfaces)).toThrow(
      /--address 192\.168\.1\.20 is not an address of this machine.*192\.168\.1\.87 \(Ethernet\)\. Nothing was started\./u,
    );
  });

  it("refuses a given loopback address and anything that is not IPv4", () => {
    const interfaces: Interfaces = {
      ...LOOPBACK,
      Ethernet: [ipv4("192.168.1.87")],
    };
    expect(() => chooseNetworkReach("127.0.0.1", interfaces)).toThrow(
      /is this machine's loopback, which a phone cannot reach/u,
    );
    expect(() => chooseNetworkReach("my-laptop.local", interfaces)).toThrow(
      ToolError,
    );
  });

  it("knows the private ranges", () => {
    expect(
      ["10.1.2.3", "172.16.0.1", "172.31.255.1", "192.168.0.1"].map(
        isPrivateIPv4,
      ),
    ).toEqual([true, true, true, true]);
    expect(
      ["172.15.0.1", "172.32.0.1", "192.169.0.1", "8.8.8.8"].map(isPrivateIPv4),
    ).toEqual([false, false, false, false]);
  });
});
