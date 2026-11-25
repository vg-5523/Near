/**
 * The client's key: which address a socket or request is counted under, and
 * the forged headers that must not change it.
 */

import { describe, expect, it } from "vitest";
import {
  UNKNOWN_ADDRESS_KEY,
  addressKeyOf,
  addressTagger,
  clientKeyOf,
} from "./clientAddress.ts";

describe("addressKeyOf", () => {
  it.each([
    ["an IPv4 address", "203.0.113.7", "4:203.0.113.7"],
    ["an IPv4 address with spaces around it", " 203.0.113.7 ", "4:203.0.113.7"],
    ["an IPv4 address written as IPv6", "::ffff:203.0.113.7", "4:203.0.113.7"],
    [
      "an IPv4 address written as IPv6 in hexadecimal",
      "::ffff:cb00:7107",
      "4:203.0.113.7",
    ],
    [
      "an IPv6 address, by its first 64 bits",
      "2001:db8:1:2:3:4:5:6",
      "6:2001:db8:1:2",
    ],
    ["a short IPv6 address", "2001:db8::1", "6:2001:db8:0:0"],
    ["the IPv6 loopback", "::1", "6:0:0:0:0"],
    ["an IPv6 address with a zone", "fe80::1%eth0", "6:fe80:0:0:0"],
  ])("keys %s", (_name, address, key) => {
    expect(addressKeyOf(address)).toBe(key);
  });

  it("puts every address of one IPv6 block of 64 under one key, so one client cannot pose as many", () => {
    const keys = new Set(
      Array.from({ length: 50 }, (_, i) =>
        addressKeyOf(`2001:db8:aa:bb::${(i + 1).toString(16)}`),
      ),
    );
    expect(keys).toEqual(new Set(["6:2001:db8:aa:bb"]));
    expect(addressKeyOf("2001:db8:aa:bc::1")).not.toBe("6:2001:db8:aa:bb");
  });

  it.each([
    ["nothing", ""],
    ["a name", "localhost"],
    ["a list", "203.0.113.7, 198.51.100.1"],
    ["an address with a port", "203.0.113.7:443"],
    ["an IPv4 address out of range", "203.0.113.256"],
    ["garbage", "not an address"],
  ])("refuses %s", (_name, address) => {
    expect(addressKeyOf(address)).toBeNull();
  });
});

describe("clientKeyOf", () => {
  const socketAddress = "::ffff:10.0.0.5";

  it("reads the socket's own address when no header is configured, whatever header the client sends", () => {
    for (const forged of ["203.0.113.7", "198.51.100.1", "::1"]) {
      expect(
        clientKeyOf({
          header: null,
          headers: { "x-real-ip": forged, "x-forwarded-for": forged },
          socketAddress,
        }),
      ).toBe("4:10.0.0.5");
    }
  });

  it("reads the configured header when it holds one address", () => {
    expect(
      clientKeyOf({
        header: "x-real-ip",
        headers: { "x-real-ip": "203.0.113.7" },
        socketAddress,
      }),
    ).toBe("4:203.0.113.7");
  });

  it.each([
    ["missing", {}],
    ["empty", { "x-real-ip": "" }],
    ["a list", { "x-real-ip": "203.0.113.7, 198.51.100.1" }],
    ["sent twice", { "x-real-ip": ["203.0.113.7", "198.51.100.1"] }],
    ["not an address", { "x-real-ip": "everyone" }],
  ])(
    "falls back to the socket's address when the header is %s, so an odd header chooses no key",
    (_name, headers) => {
      expect(clientKeyOf({ header: "x-real-ip", headers, socketAddress })).toBe(
        "4:10.0.0.5",
      );
    },
  );

  it("never reads another header, such as X-Forwarded-For", () => {
    expect(
      clientKeyOf({
        header: "x-real-ip",
        headers: { "x-forwarded-for": "203.0.113.7" },
        socketAddress,
      }),
    ).toBe("4:10.0.0.5");
  });

  it("keys a socket whose address cannot be read as unknown", () => {
    expect(
      clientKeyOf({ header: null, headers: {}, socketAddress: undefined }),
    ).toBe(UNKNOWN_ADDRESS_KEY);
  });
});

describe("addressTagger", () => {
  it("gives one key one tag within a run, two keys two tags, and another tag in another run", () => {
    const tagOf = addressTagger("aaaaaaaaaaaaaaaa");
    const other = addressTagger("bbbbbbbbbbbbbbbb");
    expect(tagOf("4:203.0.113.7")).toBe(tagOf("4:203.0.113.7"));
    expect(tagOf("4:203.0.113.7")).not.toBe(tagOf("4:203.0.113.8"));
    expect(other("4:203.0.113.7")).not.toBe(tagOf("4:203.0.113.7"));
    expect(tagOf("4:203.0.113.7")).toMatch(/^[0-9a-f]{8}$/u);
  });
});
