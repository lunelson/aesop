import path from "path";

import { build } from "vite";

import getBaseViteConfig from "./vite-base.js";

/**
 * @param config {import("../shared/types").Config}
 * @param configFolder {string}
 */
const viteProd = async (config, configFolder) => {
  /**
   * @type {import('vite').InlineConfig}
   */
  const viteConfig = await getBaseViteConfig(config, configFolder, {
    mode: config.mode || "production",
    build: {
      outDir: path.join(process.cwd(), config.outDir),
      emptyOutDir: true,
      chunkSizeWarningLimit: 2000,
    },
  });
  await build(viteConfig);
};

export default viteProd;
