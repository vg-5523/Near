/**
 * The user's nickname: made the first time the app opens and kept on the
 * device through the storage module.
 *
 * A tab whose page address gives a user id is a made-up user for that tab
 * only, as `identity.ts` treats it, so it gets a new nickname of its own that
 * is never stored: tabs of one browser share their storage, and would
 * otherwise all show the same nickname.
 *
 * Delegates: making it, to `nickname.ts`; keeping it, to `storage.ts`;
 * randomness, to `random.ts`.
 */

import { log as rootLog } from "./log";
import { makeNickname, storedOrNewNickname } from "./nickname";
import { fillRandom } from "./random";
import { STORAGE_KEYS, readStored, writeStored } from "./storage";

const log = rootLog.child({ module: "nickname" });

/** A new nickname for a tab whose address gives the user id; it is never stored. */
export function tabNickname(): string {
  return makeNickname(fillRandom);
}

/** The stored nickname, or a new one, which is stored. A nickname that cannot be stored is still used. */
export async function loadNickname(): Promise<string> {
  const { nickname, isNew } = storedOrNewNickname(
    await readStored(STORAGE_KEYS.nickname),
    fillRandom,
  );
  if (isNew) {
    const isStored = await writeStored(STORAGE_KEYS.nickname, nickname);
    log.info("nickname made", { isStored });
  }
  return nickname;
}
