import { config, stories } from "virtual:generated-list";

import defaultConfig from "../../shared/default-config";
import type { Config } from "../../shared/types";
import debug from "./debug";
import { sortStories } from "./story-order";

const mergedConfig: Config = { ...defaultConfig, ...config };
if (mergedConfig.defaultStory === "") {
  mergedConfig.defaultStory = sortStories(Object.keys(stories), mergedConfig.storyOrder)[0];
}

debug("Final config", mergedConfig);

export default mergedConfig;
