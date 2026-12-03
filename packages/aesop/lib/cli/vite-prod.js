import path from "path";

import { build } from "vite";

import getBaseViteConfig from "./vite-base.js";

/**
 * @param {import("../shared/types").Config} config
 * @param {string} configFolder
 * @param {import("../shared/types").EntryData} [entryData]
 */
const viteProd = async (config, configFolder, entryData) => {
  /**
   * @type {import('vite').InlineConfig}
   */
  const viteConfig = await getBaseViteConfig(
    config,
    configFolder,
    { command: "build", mode: config.mode || "production", isPreview: false },
    {
      build: {
        outDir: path.join(process.cwd(), config.outDir),
        emptyOutDir: true,
        chunkSizeWarningLimit: 2000,
      },
    },
    entryData,
  );
  await build(viteConfig);
};

export default viteProd;
