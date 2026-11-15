/**
 * Tests of which server address the hosted web export is built for.
 */

import { describe, expect, it } from "vitest";
import { HostedBuildError, hostedServerUrl } from "./hostedBuild.ts";

describe("hostedServerUrl", () => {
  it("reaches the host's public domain over https", () => {
    expect(
      hostedServerUrl({ RAILWAY_PUBLIC_DOMAIN: "made-up.up.railway.app" }),
    ).toBe("https://made-up.up.railway.app");
  });

  it("takes an address given in EXPO_PUBLIC_SERVER_URL over the domain", () => {
    expect(
      hostedServerUrl({
        EXPO_PUBLIC_SERVER_URL: "http://localhost:3104",
        RAILWAY_PUBLIC_DOMAIN: "made-up.up.railway.app",
      }),
    ).toBe("http://localhost:3104");
  });

  it("takes an empty address as none", () => {
    expect(
      hostedServerUrl({
        EXPO_PUBLIC_SERVER_URL: " ",
        RAILWAY_PUBLIC_DOMAIN: "made-up.up.railway.app",
      }),
    ).toBe("https://made-up.up.railway.app");
  });

  it("refuses to build for no server", () => {
    expect(() => hostedServerUrl({})).toThrow(HostedBuildError);
    expect(() => hostedServerUrl({ RAILWAY_PUBLIC_DOMAIN: "" })).toThrow(
      /Neither EXPO_PUBLIC_SERVER_URL nor RAILWAY_PUBLIC_DOMAIN is set/u,
    );
  });

  it.each([
    "https://made-up.up.railway.app",
    "made-up.up.railway.app/path",
    "localhost",
  ])("refuses a domain that is not a host name: %s", (domain) => {
    expect(() => hostedServerUrl({ RAILWAY_PUBLIC_DOMAIN: domain })).toThrow(
      /RAILWAY_PUBLIC_DOMAIN must be a host name/u,
    );
  });
});
