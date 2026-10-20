import type * as React from "react";

import {
  ActionType,
  ThemeState,
  ModeState,
  type ArgControlType,
  type GlobalAction,
  type Meta,
  type MetaJson as BaseMetaJson,
  type MetaJsonStory as BaseMetaJsonStory,
} from "../shared/types";
import { useAesopContext } from "./src/context";

export type {
  UserConfig,
  StoryDecorator,
  Args,
  ArgType,
  ArgTypes,
  StoryParameters,
  GlobalAction,
  GlobalState,
  GlobalProvider,
  SourceHeader,
  StoryDefault,
  Story,
  Meta,
} from "../shared/types";
export * as ui from "./src/ui";
export * as icons from "./src/icons";

export { useAesopContext, ActionType, ThemeState, ModeState };
export type ControlType = ArgControlType;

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

export type MetaJson = BaseMetaJson<Meta>;
export type MetaJsonStory = BaseMetaJsonStory<Meta>;
