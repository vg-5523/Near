/**
 * Every feature the server runs, collected from the exports of the handler index.
 *
 * The type check fails here if the index exports anything that is not a `Feature`.
 */

import type { Feature } from "../feature.ts";
import * as handlers from "./index.ts";

/** Every feature, in the order the handler index lists them. */
export const FEATURES: readonly Feature[] = Object.values(handlers);
