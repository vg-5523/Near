/**
 * The Overpass font file, as the module id the bundler gives it.
 *
 * It is the one place the file is named. Both font loaders import it; no test
 * does, since the test run can neither type this `require` nor load a font
 * file.
 */

/** The module id of the variable Overpass font file, weights 100 to 900. */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- the bundler turns this require into the font file's asset id, and no import of a .ttf is typed
export const FACT_FONT_ASSET = require<number>("../../assets/fonts/Overpass-wght.ttf");
