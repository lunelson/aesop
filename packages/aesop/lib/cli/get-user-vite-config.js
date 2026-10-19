import { isAbsolute, join } from "path";

import { loadConfigFromFile } from "vite";

import debug from "./debug.js";

// vite.config.js paths are relative to the project root
// but for aesop, the root is in a different package, so
// we just magically fix it for the user
// users can should use absolute paths in the config to be safe

/**
 * @param publicDir {string | false}
 */
const getPublicDir = (publicDir) => {
  if (!publicDir) {
    return false;
  }
  if (isAbsolute(publicDir)) {
    return publicDir;
  }
  return join(process.cwd(), publicDir || "public");
};

/**
 * @param cacheDir {string | undefined}
 */
const getCacheDir = (cacheDir) => {
  if (!cacheDir) {
    return join(process.cwd(), "node_modules/.vite");
  }
  if (isAbsolute(cacheDir)) {
    return cacheDir;
  }
  return join(process.cwd(), cacheDir);
};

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
 * @param {import("vite").ConfigEnv["command"]} command
 * @param {string} mode
 * @param {string | undefined} viteConfig
 */
export default async (command, mode, viteConfig) => {
  const userViteConfig = await loadConfigFromFile({ command, mode }, viteConfig).then(
    (loaded) => loaded?.config,
  );
  if (!userViteConfig) {
    return {
      userViteConfig: /** @type {import("vite").UserConfig} */ ({}),
      hasReactPlugin: false,
      hasReactSwcPlugin: false,
      hasTSConfigPathPlugin: false,
    };
  }

  debug(`user vite config loaded:`);
  debug(userViteConfig);

  if (userViteConfig.publicDir) {
    userViteConfig.publicDir = getPublicDir(userViteConfig.publicDir);
  }
  if (userViteConfig.cacheDir) {
    userViteConfig.cacheDir = getCacheDir(userViteConfig.cacheDir);
  }

  // detect the user's react and tsconfig-paths plugins so the
  // defaults don't add them again
  return {
    userViteConfig,
    hasReactPlugin: hasPlugin(userViteConfig.plugins, "vite:react-babel"),
    hasReactSwcPlugin: hasPlugin(userViteConfig.plugins, "vite:react-swc"),
    hasTSConfigPathPlugin: hasPlugin(userViteConfig.plugins, "vite:tsconfig-paths"),
  };
};
