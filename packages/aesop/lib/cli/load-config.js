import path from "path";
import { pathToFileURL } from "url";

import defaultConfig from "../shared/default-config.js";
import merge from "../shared/merge.js";
import debug from "./debug.js";

/**
 * @param {string} configFolder
 */
const loadConfig = async (configFolder) => {
  try {
    /**
     * @type {import('../shared/types').UserConfig}
     */
    const config = (await import(pathToFileURL(path.join(configFolder, "config.mjs")).href))
      .default;
    if (Object.keys(config).length === 0) {
      debug("Custom config is empty.");
    } else {
      debug(`Custom config found: ${JSON.stringify(config, null, "  ")}`);
    }
    const mergedConfig = merge(defaultConfig, config);
    if (config?.addons?.width?.options) {
      mergedConfig.addons.width.options = /** @type {Record<string, number>} */ (
        config.addons.width.options
      );
    }
    return /** @type {import("../shared/types").Config} */ (mergedConfig);
  } catch (e) {
    debug(`No custom config found.`);
    return /** @type {import("../shared/types").Config} */ (merge(defaultConfig));
  }
};

export default loadConfig;
