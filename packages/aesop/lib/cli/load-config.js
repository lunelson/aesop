import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

import defaultConfig from "../shared/default-config.js";
import merge from "../shared/merge.js";
import debug from "./debug.js";

/**
 * @param {string} configFolder
 */
const loadConfig = async (configFolder) => {
  const configPath = path.join(configFolder, "config.mjs");
  if (!fs.existsSync(configPath)) {
    debug(`No custom config found at ${configPath}.`);
    return /** @type {import("../shared/types").Config} */ (merge(defaultConfig));
  }
  /** @type {import('../shared/types').UserConfig} */
  let config;
  try {
    config = (await import(pathToFileURL(configPath).href)).default ?? {};
  } catch (error) {
    throw new Error(`Failed to load ${configPath}`, { cause: error });
  }
  debug(`Custom config found: ${JSON.stringify(config, null, "  ")}`);
  const mergedConfig = merge(defaultConfig, config);
  if (config.addons?.width?.options) {
    mergedConfig.addons.width.options = /** @type {Record<string, number>} */ (
      config.addons.width.options
    );
  }
  return /** @type {import("../shared/types").Config} */ (mergedConfig);
};

export default loadConfig;
