import type * as React from "react";

import type {
  Args,
  ArgTypes,
  GlobalProvider,
  ParsedStoriesResult,
  SourceHeader,
} from "../../../shared/types";
import type { toClientConfig } from "./get-config-import.js";

// Emitted by get-generated-list.js.
declare module "virtual:generated-list" {
  export const config: ReturnType<typeof toClientConfig>;
  export const appId: string;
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
