/**
 * The web page's address parameters, on a phone: there is no address, so there
 * are none. The web build loads `address.web.ts` in its place.
 *
 * Import it as `./address`, with no extension, so that Metro picks the web file
 * for the web build.
 */

import { NO_ADDRESS_PARAMS, type AddressParams } from "./addressParams";

/** The address parameters of this tab: on a phone, always none. */
export function readAddressParams(): AddressParams {
  return NO_ADDRESS_PARAMS;
}
