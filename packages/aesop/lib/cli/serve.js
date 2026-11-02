#!/usr/bin/env node

import applyCLIConfig from "./apply-cli-config.js";
import debug from "./debug.js";
import viteDev from "./vite-dev.js";

/**
 * @param params {import("../shared/types").CLIParams}
 */
const serve = async (params = {}) => {
  debug("Starting serve command");
  const { configFolder, config } = await applyCLIConfig(params);
  await viteDev(config, configFolder);
};

export default serve;
