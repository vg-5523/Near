/**
 * Opening the phone's settings for the app, in the web build: a browser
 * cannot. The page with no room draws no settings key there.
 *
 * Its sentences that send a person to "your phone's settings" stand as they
 * are in a browser: on a phone, the browser's own location permission is in
 * the phone's settings, under the browser's name, and a refusal for the site
 * alone is in the browser's settings, a step from there. A computer's
 * browser is a developer's.
 */

/** Whether this platform can open the phone's settings for the app: a browser cannot. */
export const canOpenSettings = false;

/** Does nothing: no key calls it in the web build, since `canOpenSettings` is false. */
export function openSettings(): void {
  // A browser has no way to the phone's settings.
}
