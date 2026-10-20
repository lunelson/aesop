#!/usr/bin/env node

import applyCLIConfig from "./apply-cli-config.js";
import { getMetaJson } from "./stories/generate/get-meta-json.js";
import { discoverStories } from "./stories/parse/get-entry-data.js";

const getMeta = async (params = {}) => {
  const { config } = await applyCLIConfig(params);
  const entryData = await discoverStories(config.stories);
  const meta = getMetaJson(entryData);
  return meta;
};

export default getMeta;
