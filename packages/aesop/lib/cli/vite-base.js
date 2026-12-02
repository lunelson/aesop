import fs from "fs";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";

import react from "@vitejs/plugin-react";
import { mergeConfig, normalizePath } from "vite";

import debug from "./debug.js";
import getAppRoot from "./get-app-root.js";
import getUserViteConfig from "./get-user-vite-config.js";
import devServerPlugin from "./stories/dev-server.js";
import { createStoryDiscovery } from "./stories/discovery.js";
import aesopPlugin from "./stories/vite-plugin.js";

/**
 * Stories and the app must share the project's React, even when Aesop is
 * linked from outside the project and has its own copy (possibly another major).
 * @param root {string}
 * @returns {import('vite').Alias[]}
 */
export const projectReactAlias = (root = process.cwd()) => {
  const projectRequire = createRequire(path.resolve(root, "package.json"));
  return ["react", "react-dom"].flatMap((name) => {
    try {
      const dir = normalizePath(path.dirname(projectRequire.resolve(`${name}/package.json`)));
      return [{ find: new RegExp(`^${name}(?=/|$)`), replacement: dir }];
    } catch {
      return [];
    }
  });
};

/**
 * @param {import("../shared/types").Config} aesopConfig
 * @param {string} configFolder
 * @param {import('vite').ConfigEnv} configEnv how Vite will run this config
 * @param {import('vite').InlineConfig} viteConfig
 * @param {import("../shared/types").EntryData} [entryData] stories the caller
 *   already discovered
 */
const getBaseViteConfig = async (aesopConfig, configFolder, configEnv, viteConfig, entryData) => {
  const isDev = configEnv.command === "serve" && !configEnv.isPreview;
  const { userViteConfig, hasReactPlugin, hasReactSwcPlugin, hasTSConfigPathPlugin } =
    await getUserViteConfig(configEnv, aesopConfig.viteConfig);
  const discovery = createStoryDiscovery(aesopConfig.stories, entryData);

  debug("User provided @vite/plugin-react: %s", hasReactPlugin);
  debug("User provided @vite/plugin-react-swc: %s", hasReactSwcPlugin);

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const inaesopMonorepo = fs.existsSync(
    path.join(__dirname, "../../../../e2e/addons/package.json"),
  );
  debug("Executed from the aesop monorepo: %s", inaesopMonorepo);

  // Vite resolves tsconfig `paths` natively unless the user brings
  // vite-tsconfig-paths.
  const resolve = { tsconfigPaths: !hasTSConfigPathPlugin, alias: projectReactAlias() };

  /**
   * @type {import('vite').InlineConfig}
   */
  const config = {
    ...viteConfig,
    mode: configEnv.mode,
    base: aesopConfig.base,
    configFile: false,
    root: getAppRoot(),
    resolve,
    ...(isDev
      ? {
          optimizeDeps: {
            include: [
              "react",
              "react-dom",
              "react-dom/client",
              "react-hotkeys-hook",
              "react/jsx-runtime",
              "react/jsx-dev-runtime",
              "react-inspector",
              "classnames",
              "debug",
              "history",
              "query-string",
              "prism-react-renderer",
              ...(inaesopMonorepo ? [] : ["@lunelson/aesop"]),
            ],
            entries: [
              path.join(configFolder, "components.js"),
              path.join(configFolder, "components.jsx"),
              path.join(configFolder, "components.tsx"),
              path.join(configFolder, "components.ts"),
              ...(await discovery.getFiles()).map((story) => path.join(process.cwd(), story)),
            ],
          },
        }
      : {}),
    // Story-format plugins (e.g. the removed MDX plugin, see CUTS.md) go here.
    plugins: [
      aesopPlugin(aesopConfig, configFolder, discovery),
      devServerPlugin(aesopConfig, discovery),
      !hasReactPlugin && !hasReactSwcPlugin && react(),
    ],
  };
  return mergeConfig(userViteConfig, config);
};

export default getBaseViteConfig;
