#!/usr/bin/env node

import applyCLIConfig from "./apply-cli-config.js";
import debug from "./debug.js";
import vitePreview from "./vite-preview.js";

/**
 * @param params {import("../shared/types").CLIParams}
 */
const preview = async (params = {}) => {
  debug("Starting preview command");
  const { configFolder, config } = await applyCLIConfig(params);
  await vitePreview(config, configFolder);
};

export default preview;
