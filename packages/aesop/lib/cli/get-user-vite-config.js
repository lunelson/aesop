import path from "path";

import { loadConfigFromFile } from "vite";

import debug from "./debug.js";

// vite.config.js paths are relative to the project root
// but for aesop, the root is in a different package, so
// we rebase them relative to the user's cwd.

/**
 * Whether a plugin with this name is in the (possibly nested) plugin list.
 * @param {import("vite").PluginOption[] | undefined} plugins
 * @param {string} name
 * @returns {boolean}
 */
const hasPlugin = (plugins = [], name) =>
  plugins.some((plugin) =>
    Array.isArray(plugin)
      ? hasPlugin(plugin, name)
      : Boolean(plugin && "name" in plugin && plugin.name === name),
  );

/**
 * Pure decision: rebases user Vite config paths relative to `cwd` and
 * detects React / tsconfig-paths plugins.
 *
 * @param {import("vite").UserConfig | undefined} loadedConfig
 * @param {string} [cwd]
 */
export const resolveUserViteConfig = (loadedConfig = {}, cwd = process.cwd()) => {
  /** @type {import("vite").UserConfig} */
  const userViteConfig = {
    ...loadedConfig,
    publicDir:
      loadedConfig.publicDir === false || loadedConfig.publicDir === ""
        ? false
        : path.resolve(cwd, loadedConfig.publicDir || "public"),
    cacheDir: path.resolve(cwd, loadedConfig.cacheDir || "node_modules/.vite"),
    envDir: loadedConfig.envDir === false ? false : path.resolve(cwd, loadedConfig.envDir || "."),
    css: {
      ...loadedConfig.css,
      postcss:
        typeof loadedConfig.css?.postcss === "string"
          ? path.resolve(cwd, loadedConfig.css.postcss)
          : (loadedConfig.css?.postcss ?? cwd),
    },
  };

  return {
    userViteConfig,
    hasReactPlugin: hasPlugin(userViteConfig.plugins, "vite:react-babel"),
    hasReactSwcPlugin: hasPlugin(userViteConfig.plugins, "vite:react-swc"),
    hasTSConfigPathPlugin: hasPlugin(userViteConfig.plugins, "vite:tsconfig-paths"),
  };
};

/**
 * @param {import("vite").ConfigEnv["command"]} command
 * @param {string} mode
 * @param {string | undefined} viteConfig
 */
export default async (command, mode, viteConfig) => {
  const loaded = await loadConfigFromFile({ command, mode }, viteConfig).then((res) => res?.config);
  if (loaded) {
    debug(`user vite config loaded:`);
    debug(loaded);
  }
  return resolveUserViteConfig(loaded);
};
