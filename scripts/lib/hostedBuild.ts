/**
 * The address of the server a hosted web export is built to talk to.
 *
 * The export writes `EXPO_PUBLIC_SERVER_URL` into the bundle
 * (`apps/mobile/src/lib/config.ts`), so the address is fixed when it is
 * built. An address given in `EXPO_PUBLIC_SERVER_URL` is used as it is; with
 * none, the host's public domain, `RAILWAY_PUBLIC_DOMAIN`, which Railway sets
 * for a build, is reached over `https://`, and the socket then over `wss://`.
 *
 * Owns: which of the two it is.
 */

/** No address can be worked out for the hosted export. */
export class HostedBuildError extends Error {
  override name = "HostedBuildError";
}

/** A host name: letters, digits and hyphens in dot-separated labels. */
const DOMAIN_PATTERN = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/iu;

/**
 * The server address for the hosted export, from `EXPO_PUBLIC_SERVER_URL` or
 * else `RAILWAY_PUBLIC_DOMAIN`.
 *
 * @throws HostedBuildError when neither is set, or the domain is not a host name.
 */
export function hostedServerUrl(
  env: Readonly<Record<string, string | undefined>>,
): string {
  const given = env["EXPO_PUBLIC_SERVER_URL"]?.trim() ?? "";
  if (given !== "") {
    return given;
  }
  const domain = env["RAILWAY_PUBLIC_DOMAIN"]?.trim() ?? "";
  if (domain === "") {
    throw new HostedBuildError(
      "Neither EXPO_PUBLIC_SERVER_URL nor RAILWAY_PUBLIC_DOMAIN is set, so the web export would know no server. On Railway, give the service a public domain before it builds; elsewhere, set EXPO_PUBLIC_SERVER_URL to the server's address.",
    );
  }
  if (!DOMAIN_PATTERN.test(domain)) {
    throw new HostedBuildError(
      `RAILWAY_PUBLIC_DOMAIN must be a host name such as example.up.railway.app (got ${JSON.stringify(domain)}).`,
    );
  }
  return `https://${domain}`;
}
