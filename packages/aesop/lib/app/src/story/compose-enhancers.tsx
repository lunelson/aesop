import * as React from "react";
import { args, argTypes } from "virtual:generated-list";

import type { Story, StoryDecorator, StoryDefault, StoryParameters } from "../../../shared/types";
import { useAesopContext } from "../context";
import config from "../get-config";
import ArgsProvider from "./args-provider";

type StoryModule = { default?: StoryDefault } & { [namedExport: string]: Story };

export default function composeEnhancers(module: StoryModule, storyName: string) {
  let decorators: StoryDecorator[] = [];
  let parameters: StoryParameters = {};
  const props = {
    args: {
      ...args,
      ...(module.default && module.default.args ? module.default.args : {}),
      ...(module[storyName].args ? module[storyName].args : {}),
    },
    argTypes: {
      ...argTypes,
      ...(module.default && module.default.argTypes ? module.default.argTypes : {}),
      ...(module[storyName].argTypes ? module[storyName].argTypes : {}),
    },
    component: module[storyName],
    defaultStory: config.defaultStory,
  };
  if (module[storyName] && Array.isArray(module[storyName].decorators)) {
    decorators = [...decorators, ...module[storyName].decorators];
  }
  if (module.default && Array.isArray(module.default.decorators)) {
    decorators = [...decorators, ...module.default.decorators];
  }
  parameters = {
    ...(module.default && module.default.parameters ? module.default.parameters : {}),
    ...(module[storyName].parameters ? module[storyName].parameters : {}),
  };

  return function RenderDecoratedStory() {
    const { globalState } = useAesopContext();
    // Per-story wrappers (e.g. the removed MSW addon, see CUTS.md) go here.
    const WithArgs = React.useMemo(
      () =>
        function RenderWithArgs() {
          return <ArgsProvider {...props} />;
        },
      [],
    );
    if (decorators.length === 0) return <WithArgs />;
    const getBindedDecorator = (i: number) => {
      return React.useRef(() => {
        const context = useAesopContext();
        const args: { [key: string]: any } = {};
        Object.keys(context.globalState.control).forEach(
          (key) => (args[key] = context.globalState.control[key].value),
        );
        return decorators[i](i === 0 ? WithArgs : getBindedDecorator(i - 1), {
          ...context,
          parameters,
          argTypes: props.argTypes,
          args,
        });
      }).current;
    };
    const Decorated = getBindedDecorator(decorators.length - 1);
    return globalState.controlInitialized ? <Decorated /> : <WithArgs />;
  };
}
