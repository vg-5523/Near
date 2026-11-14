/**
 * Who this user is: the user id the app connects with.
 *
 * A user id from the web page's address is used for that tab only and never
 * stored. Otherwise the stored id is used, and the first time there is none, a
 * new one is made at random and stored. Two callers on first open share one
 * load, so they get the same id.
 *
 * Delegates: making the id and sharing the load, to `userId.ts`; keeping it, to
 * `storage.ts`; randomness, to `random.ts`.
 */

import { log as rootLog } from "./log";
import { fillRandom } from "./random";
import { STORAGE_KEYS, readStored, writeStored } from "./storage";
import { createStoredUserIdLoader } from "./userId";

const log = rootLog.child({ module: "identity" });

/** The user id in use, and where it came from. */
export interface Identity {
  readonly userId: string;
  readonly source: "address" | "stored" | "new";
}

/** The one loader of the stored id, so that loads in flight are shared. */
const loadStoredUserId = createStoredUserIdLoader({
  read: () => readStored(STORAGE_KEYS.userId),
  write: (userId) => writeStored(STORAGE_KEYS.userId, userId),
  fillRandom,
});

/** Finds the user id to connect with: the address's, else the stored one, else a new one, which is stored. */
export async function loadIdentity(
  addressUserId: string | null,
): Promise<Identity> {
  if (addressUserId !== null) {
    return { userId: addressUserId, source: "address" };
  }
  const stored = await loadStoredUserId();
  if (stored.isNew) {
    log.info("user id made", { isStored: stored.isStored });
    return { userId: stored.userId, source: "new" };
  }
  return { userId: stored.userId, source: "stored" };
}
