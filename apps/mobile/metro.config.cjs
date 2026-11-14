/**
 * The app's Metro configuration: Expo's defaults, with the transform cache kept
 * in this app's own git-ignored `.metro-cache` folder.
 *
 * Expo's default cache is one folder in the system's temporary directory, which
 * every worktree on the machine would share, so one worktree's cache clean-up
 * would reach another's. It is CommonJS because the app's `package.json` sets
 * `"type": "module"` and Expo documents this file in CommonJS.
 */

const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { FileStore } = require("@expo/metro-config/file-store");

const config = getDefaultConfig(__dirname);

module.exports = {
  ...config,
  cacheStores: [new FileStore({ root: path.join(__dirname, ".metro-cache") })],
};
