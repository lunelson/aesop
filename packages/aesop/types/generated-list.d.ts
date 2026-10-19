import type * as React from "react";

import type { Args, ArgTypes, GlobalProvider, SourceHeader } from "../lib/app/exports";
import type { ClientConfig, ParsedStoriesResult } from "../lib/shared/types";

// Emitted by lib/cli/vite-plugin/generate/get-generated-list.js.
declare module "virtual:generated-list" {
  export const config: ClientConfig;
  export const errorMessage: string;
  export const args: Args;
  export const argTypes: ArgTypes;
  export const stories: {
    [storyId: string]: {
      entry: string;
      locStart: number;
      locEnd: number;
      component: React.FC;
      meta?: ParsedStoriesResult["storyParams"][string];
    };
  };
  export const storySource: { [storyId: string]: string };
  export const Provider: GlobalProvider;
  export const StorySourceHeader: SourceHeader;
}
