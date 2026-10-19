import type * as React from "react";

import {
  ActionType,
  ThemeState,
  ModeState,
  type ArgControlType,
  type Args,
  type ArgType,
  type ArgTypes,
  type Config,
  type GlobalAction,
  type GlobalState,
  type KnownMeta,
  type MetaJson as BaseMetaJson,
  type MetaJsonStory as BaseMetaJsonStory,
  type StoryDecorator,
  type StoryParameters,
} from "../shared/types";
import { useAesopContext } from "./src/context";

export type { UserConfig } from "../shared/types";
export * as ui from "./src/ui";
export * as icons from "./src/icons";

type ReactNodeWithoutObject = React.ReactElement | string | number | boolean | null | undefined;

export { useAesopContext, ActionType, ThemeState, ModeState };
export type { StoryDecorator, Args, ArgType, ArgTypes, StoryParameters };
export type ControlType = ArgControlType;

// deprecated, linkTo is just easier to use
export const useLink = () => {
  const { dispatch } = useAesopContext();
  return (value: string) => dispatch({ type: ActionType.UpdateStory, value });
};

export const linkTo = (value: string) => {
  const dispatch = (window as any).aesopDispatch as React.Dispatch<GlobalAction>;
  return () => dispatch({ type: ActionType.UpdateStory, value });
};

export const action = (name: string) => {
  const dispatch = (window as any).aesopDispatch as React.Dispatch<GlobalAction>;
  return (event?: any) =>
    dispatch({
      type: ActionType.UpdateAction,
      value: { name, event },
      clear: false,
    });
};

export type { GlobalAction, GlobalState };

export type GlobalProvider = React.FC<{
  globalState: GlobalState;
  dispatch: React.Dispatch<GlobalAction>;
  config: Config;
  children: ReactNodeWithoutObject;
  storyMeta?: Meta;
}>;

export type SourceHeader = React.FC<{
  path: string;
  locStart: number;
  locEnd: number;
}>;

export interface StoryDefault<P = {}> {
  args?: Args<P>;
  argTypes?: ArgTypes<P>;
  decorators?: StoryDecorator<P>[];
  meta?: Meta;
  title?: string;
  parameters?: StoryParameters;
}

export interface Story<P = {}> extends React.FC<P> {
  args?: Args<P>;
  argTypes?: ArgTypes<P>;
  decorators?: StoryDecorator<P>[];
  meta?: Meta;
  storyName?: string;
  parameters?: StoryParameters;
}

export interface Meta extends KnownMeta {
  [key: string]: any;
}

export type MetaJson = BaseMetaJson<Meta>;
export type MetaJsonStory = BaseMetaJsonStory<Meta>;
