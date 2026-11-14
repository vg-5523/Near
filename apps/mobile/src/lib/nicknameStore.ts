/**
 * The user's nickname: made the first time the app opens and kept on the
 * device through the storage module.
 *
 * A tab whose page address gives a user id is a made-up user for that tab
 * only, as `identity.ts` treats it, so it gets a new nickname of its own that
 * is never stored: tabs of one browser share their storage, and would
 * otherwise all show the same nickname.
 *
 * Delegates: making it and sharing a load, to `nickname.ts`; keeping it, to `storage.ts`;
 * randomness, to `random.ts`.
 */

import { log as rootLog } from "./log";
import { createStoredNicknameLoader, makeNickname } from "./nickname";
import { fillRandom } from "./random";
import { STORAGE_KEYS, readStored, writeStored } from "./storage";

const log = rootLog.child({ module: "nickname" });

/** A new nickname for a tab whose address gives the user id; it is never stored. */
export function tabNickname(): string {
  return makeNickname(fillRandom);
}

/** The one loader of the stored nickname, so that loads in flight are shared. */
const loadStoredNickname = createStoredNicknameLoader({
  read: () => readStored(STORAGE_KEYS.nickname),
  write: (nickname) => writeStored(STORAGE_KEYS.nickname, nickname),
  fillRandom,
});

/**
 * The stored nickname, or a new one, which is stored. A nickname that cannot
 * be stored is still used. Two calls at first open share one load.
 */
export async function loadNickname(): Promise<string> {
  const stored = await loadStoredNickname();
  if (stored.isNew) {
    log.info("nickname made", { isStored: stored.isStored });
  }
  return stored.nickname;
}
