/**
 * Who this user is: the user id the app connects with.
 *
 * A user id from the web page's address is used for that tab only and never
 * stored. Otherwise the stored id is used, and the first time there is none, a
 * new one is made at random and stored.
 *
 * Delegates: making the id, to `userId.ts`; keeping it, to `storage.ts`.
 */

import { getRandomValues } from "expo-crypto";
import { log as rootLog } from "./log";
import { STORAGE_KEYS, readStored, writeStored } from "./storage";
import { storedOrNewUserId } from "./userId";

const log = rootLog.child({ module: "identity" });

/** The user id in use, and where it came from. */
export interface Identity {
  readonly userId: string;
  readonly source: "address" | "stored" | "new";
}

/** Finds the user id to connect with: the address's, else the stored one, else a new one, which is stored. */
export async function loadIdentity(
  addressUserId: string | null,
): Promise<Identity> {
  if (addressUserId !== null) {
    return { userId: addressUserId, source: "address" };
  }
  const { userId, isNew } = storedOrNewUserId(
    await readStored(STORAGE_KEYS.userId),
    (bytes) => {
      getRandomValues(bytes);
    },
  );
  if (isNew) {
    const isStored = await writeStored(STORAGE_KEYS.userId, userId);
    log.info("user id made", { isStored });
    return { userId, source: "new" };
  }
  return { userId, source: "stored" };
}
