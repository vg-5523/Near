/**
 * The web page's address parameters, on a phone: there is no address, so there
 * are none. The web build loads `address.web.ts` in its place.
 *
 * Import it as `./address`, with no extension and no suffix: Metro picks this
 * file on a phone and the web file for the web build, and the app's two
 * tsconfigs pick the same, so each program is type-checked against its own.
 */

import { NO_ADDRESS_PARAMS, type AddressParams } from "./addressParams";

/** The address parameters of this tab: on a phone, always none. */
export function readAddressParams(): AddressParams {
  return NO_ADDRESS_PARAMS;
}
