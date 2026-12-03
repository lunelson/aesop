import { config, stories } from "virtual:generated-list";

import type { ClientConfig } from "../../shared/types";
import debug from "./debug";
import { sortStories } from "./story-order";

const clientConfig: ClientConfig = {
  ...config,
  defaultStory:
    config.defaultStory || sortStories(Object.keys(stories), config.storyOrder)[0] || "",
};

debug("Final config", clientConfig);

export default clientConfig;
