import path from "path";

import merge from "../shared/merge.js";
import debug from "./debug.js";
import loadConfig from "./load-config.js";

/**
 * @param params {import("../shared/types").CLIParams}
 */
export default async function applyCLIConfig({ config: configDir = ".aesop", theme, ...params }) {
  debug(`CLI theme: ${theme || "undefined"}`);
  debug(`CLI stories: ${[params.stories ?? "undefined"].flat().join(", ")}`);
  debug(`CLI host: ${params.host || "undefined"}`);
  debug(`CLI port: ${params.port || "undefined"}`);
  debug(`CLI out: ${params.outDir || "undefined"}`);
  const configFolder = path.isAbsolute(configDir) ? configDir : path.join(process.cwd(), configDir);
  const loadedConfig = await loadConfig(configFolder);
  if (theme) loadedConfig.addons.theme.defaultState = theme;
  const config = merge(loadedConfig, params);
  debug(`Final config:\n${JSON.stringify(config, null, "  ")}`);
  process.env["VITE_PUBLIC_AESOP_THEME"] = config.addons.theme.defaultState;
  return { configFolder, config };
}
