/**
 * The app's Metro configuration: Expo's defaults, with the transform cache kept
 * in this app's own git-ignored `.metro-cache` folder, and that folder and the
 * web export's `dist` kept out of what Metro crawls.
 *
 * Expo's default cache is one folder in the system's temporary directory, which
 * every worktree on the machine would share, so one worktree's cache clean-up
 * would reach another's. It is CommonJS because the app's `package.json` sets
 * `"type": "module"` and Expo documents this file in CommonJS.
 *
 * `@expo/metro-config/file-store` is not a dependency of the app: it resolves
 * through `expo`, which depends on `@expo/metro-config` at the version its SDK
 * pins. That is accepted because `expo/metro-config` re-exports the same package
 * without its file store, so the version always matches the one Expo runs.
 */

const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { FileStore } = require("@expo/metro-config/file-store");

const config = getDefaultConfig(__dirname);

/**
 * A pattern for a folder of this app and everything inside it.
 *
 * @param {string} name the folder, relative to this app
 * @returns {RegExp}
 */
function insideFolder(name) {
  const folder = path
    .join(__dirname, name)
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^${folder}([\\\\/].*)?$`);
}

const defaultBlockList = config.resolver.blockList;

module.exports = {
  ...config,
  cacheStores: [new FileStore({ root: path.join(__dirname, ".metro-cache") })],
  resolver: {
    ...config.resolver,
    blockList: [
      ...(Array.isArray(defaultBlockList)
        ? defaultBlockList
        : [defaultBlockList]),
      insideFolder(".metro-cache"),
      insideFolder("dist"),
    ],
  },
};
