import path from "path";

import boxen from "boxen";
import { preview } from "vite";

import resolveOpen from "./resolve-open.js";
import getBaseViteConfig from "./vite-base.js";

/**
 * @param config {import("../shared/types").Config}
 * @param configFolder {string}
 */
const vitePreview = async (config, configFolder) => {
  try {
    const viteConfig = await getBaseViteConfig(config, configFolder, {
      mode: config.mode || "production",
      build: {
        outDir: path.join(process.cwd(), config.outDir),
        emptyOutDir: true,
      },
      preview: {
        host: config.previewHost,
        port: config.previewPort,
      },
    });
    viteConfig.preview = {
      ...viteConfig.preview,
      open: resolveOpen(viteConfig.preview?.open ?? viteConfig.server?.open, config.open),
    };

    const previewServer = await preview(viteConfig);
    const serverUrl =
      previewServer.resolvedUrls?.local[0] ??
      `http://localhost:${config.previewPort}${previewServer.config.base}`;
    console.log(
      boxen(`Aesop previewed at ${serverUrl}`, {
        padding: 1,
        margin: 1,
        borderStyle: "round",
        borderColor: "blue",
        titleAlignment: "center",
        textAlignment: "center",
      }),
    );
  } catch (e) {
    console.log(e);
    return false;
  }
  return true;
};

export default vitePreview;
