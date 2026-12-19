/**
 * What the phone's own bar takes at the foot of the screen. On Android the
 * safe area's bottom inset can take in the on-screen keyboard while it is open,
 * and the root layout already keeps every screen above the keyboard, so a page
 * that gave up that inset too would stand a whole keyboard too high.
 */

/** The tallest a phone's own bar is, in density-independent pixels: three keys take 48, a tablet's task bar 60, and no keyboard is this low. */
export const TALLEST_BAR = 100;

/** What the phone's bar takes, from the inset `bottom` told now and `held`, the last one that was a bar's. */
export function footInsetOf(bottom: number, held: number): number {
  return bottom <= TALLEST_BAR ? bottom : held;
}
