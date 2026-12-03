#!/usr/bin/env node

import { promises as fs } from "fs";
import path from "path";
import { performance } from "perf_hooks";

import applyCLIConfig from "./apply-cli-config.js";
import debug from "./debug.js";
import getFolderSize from "./get-folder-size.js";
import { printDiscoveryError } from "./stories/discovery.js";
import { getMetaJsonString } from "./stories/generate/get-meta-json.js";
import { discoverStories } from "./stories/parse/get-entry-data.js";
import viteProd from "./vite-prod.js";

/**
 * @param params {import("../shared/types").CLIParams}
 */
const build = async (params = {}) => {
  const startTime = performance.now();
  debug("Starting build command");
  const { configFolder, config } = await applyCLIConfig(params);
  const entryData = await discoverStories(config.stories).catch((error) => {
    printDiscoveryError(error);
    throw error;
  });
  await viteProd(config, configFolder, entryData);
  const jsonContent = getMetaJsonString(entryData);
  await fs.writeFile(path.join(process.cwd(), config.outDir, "meta.json"), jsonContent);
  console.log("✓  Meta.json successfully created.");
  const folderSize = getFolderSize(path.join(process.cwd(), config.outDir));
  const stopTime = performance.now();
  const inSeconds = (stopTime - startTime) / 1000;
  console.log(
    `⏱️  Aesop finished the production build in ${Number(inSeconds).toFixed(
      0,
    )}s producing ${folderSize} MiB of assets.`,
  );
  console.log(config.i18n.buildTooltip);
};

export default build;
