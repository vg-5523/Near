/**
 * The polls key's own measures, in density-independent pixels.
 *
 * The mockup draws no polls key: the key follows the top bar's other keys.
 * Its surface, paddings and the gap between what it holds are the raised
 * key's (`KEY` in `drawn.ts`, `.e-ctl`); its height is the keys' row's
 * (`barShedding`), its least width `PRESS_MIN`, and the gap to the keys
 * beside it `KEYS_GAP` (`topBar.ts`, `.e-bar-row`). None of those is
 * written again here.
 *
 * It holds numbers only, never a colour.
 */

/**
 * The polls key: the gap between its word and the count of open polls beside
 * it, as the members key's figures stand apart (`.e-few`), so the two read
 * as one label. The app's own: the mockup has no such key.
 */
export const POLLS_KEY = { countGap: 4 } as const;
