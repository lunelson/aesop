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
    return merge(defaultConfig);
  }
  /** @type {{ default?: import('../shared/types').UserConfig }} */
  let module;
  try {
    module = await import(pathToFileURL(configPath).href);
  } catch (error) {
    throw new Error(`Failed to load ${configPath}`, { cause: error });
  }
  if (!module.default) throw new Error(`${configPath} has no default export`);
  const config = module.default;
  debug(`Custom config found: ${JSON.stringify(config, null, "  ")}`);
  const mergedConfig = merge(defaultConfig, config);
  if (config.addons?.width?.options) {
    mergedConfig.addons.width.options = /** @type {Record<string, number>} */ (
      config.addons.width.options
    );
  }
  return mergedConfig;
};

export default loadConfig;
