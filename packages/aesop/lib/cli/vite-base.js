import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import react from "@vitejs/plugin-react";
import { globby } from "globby";
import { mergeConfig } from "vite";

import debug from "./debug.js";
import getAppRoot from "./get-app-root.js";
import getUserViteConfig from "./get-user-vite-config.js";
import devServerPlugin from "./vite-plugin/dev-server.js";
import aesopPlugin from "./vite-plugin/vite-plugin.js";

/**
 * @param aesopConfig {import("../shared/types").Config}
 * @param configFolder {string}
 * @param viteConfig {import('vite').InlineConfig}
 */
const getBaseViteConfig = async (aesopConfig, configFolder, viteConfig) => {
  const { userViteConfig, hasReactPlugin, hasReactSwcPlugin, hasTSConfigPathPlugin } =
    await getUserViteConfig(
      viteConfig.build ? "build" : "serve",
      viteConfig.mode || "production",
      aesopConfig.viteConfig,
    );

  debug("User provided @vite/plugin-react: %s", hasReactPlugin);
  debug("User provided @vite/plugin-react-swc: %s", hasReactSwcPlugin);

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const inaesopMonorepo = fs.existsSync(
    path.join(__dirname, "../../../../e2e/addons/package.json"),
  );
  debug("Executed from the aesop monorepo: %s", inaesopMonorepo);

  /** @type {import('vite').ResolveOptions & { tsconfigPaths?: boolean }} */
  const resolve = {};

  // Vite 8 resolves tsconfig `paths` natively, so we no longer need the
  // vite-tsconfig-paths plugin. Skip it under Yarn PnP (unsupported) or when
  // the user already provides their own tsconfig paths plugin.
  if (!hasTSConfigPathPlugin && !process.versions.pnp) {
    resolve.tsconfigPaths = true;
  }

  const storyEntries = (
    await globby(Array.isArray(aesopConfig.stories) ? aesopConfig.stories : [aesopConfig.stories])
  ).map((story) => path.join(process.cwd(), story));

  /**
   * @type {import('vite').InlineConfig}
   */
  const config = {
    ...viteConfig,
    base: aesopConfig.base,
    configFile: false,
    publicDir:
      typeof userViteConfig.publicDir === "undefined"
        ? path.join(process.cwd(), "public")
        : userViteConfig.publicDir,
    cacheDir: userViteConfig.cacheDir
      ? userViteConfig.cacheDir
      : path.join(process.cwd(), "node_modules/.vite"),
    root: getAppRoot(),
    css: {
      postcss:
        userViteConfig.css && userViteConfig.css.postcss
          ? userViteConfig.css.postcss
          : process.cwd(),
    },
    envDir: userViteConfig.envDir ? userViteConfig.envDir : process.cwd(),
    resolve,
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
        path.join(process.cwd(), ".aesop/components.js"),
        path.join(process.cwd(), ".aesop/components.jsx"),
        path.join(process.cwd(), ".aesop/components.tsx"),
        path.join(process.cwd(), ".aesop/components.ts"),
        ...storyEntries,
      ],
    },
    // Story-format plugins (e.g. the removed MDX plugin, see CUTS.md) go here.
    plugins: [
      aesopPlugin(aesopConfig, configFolder, viteConfig.mode || ""),
      devServerPlugin(aesopConfig),
      !hasReactPlugin && !hasReactSwcPlugin && react(),
    ],
  };
  return mergeConfig(userViteConfig, config);
};

export default getBaseViteConfig;
