import type { PrismTheme } from "prism-react-renderer";
import type * as React from "react";
import type { ServerOptions } from "vite";

import type { toClientConfig } from "../cli/stories/generate/get-config-import.js";

/** Deep partial of plain objects; arrays and functions are replaced whole, as in `merge`. */
export type RecursivePartial<T> = T extends readonly unknown[] | ((...args: never[]) => unknown)
  ? T
  : T extends object
    ? { [P in keyof T]?: RecursivePartial<T[P]> }
    : T;

export type ActionState = any[];

export type StoryOrder = string[] | ((stories: string[]) => string[]);

export enum ModeState {
  Full = "full",
  Preview = "preview",
}

export enum ThemeState {
  Light = "light",
  Dark = "dark",
  Auto = "auto",
}

/** Control types a story's `argTypes` may declare. */
export const ARG_CONTROL_TYPES = [
  "select",
  "multi-select",
  "radio",
  "inline-radio",
  "check",
  "inline-check",
  "background",
  "color",
  "date",
  "number",
  "text",
  "boolean",
  "range",
] as const;

export type ArgControlType = (typeof ARG_CONTROL_TYPES)[number];

/** Control types the controls panel renders, including ones inferred from `args`. */
export type ControlKind = ArgControlType | "string" | "complex" | "function" | "action";

export type ControlState = {
  [key: string]: Pick<ArgType, "name" | "description" | "defaultValue" | "options"> &
    Pick<NonNullable<ArgType["control"]>, "labels" | "min" | "max" | "step"> & {
      value: any;
      type?: ControlKind;
    };
};

export enum ActionType {
  UpdateAll = "update-all",
  UpdateMode = "update-mode",
  UpdateAction = "update-action",
  UpdateRtl = "update-rtl",
  UpdateSource = "update-source",
  UpdateStory = "update-story",
  UpdateTheme = "update-theme",
  UpdateWidth = "update-width",
  UpdateControl = "update-control",
  UpdateControlIntialized = "update-control-initialized",
  UpdateHotkeys = "update-hotkeys",
}

export type GlobalAction =
  | {
      type: ActionType.UpdateAll;
      value: GlobalState;
    }
  | {
      type: ActionType.UpdateMode;
      value: ModeState;
    }
  | {
      type: ActionType.UpdateAction;
      clear: boolean;
      value: any;
    }
  | {
      type: ActionType.UpdateRtl;
      value: boolean;
    }
  | {
      type: ActionType.UpdateSource;
      value: boolean;
    }
  | {
      type: ActionType.UpdateWidth;
      value: number;
    }
  | {
      type: ActionType.UpdateStory;
      value: string;
    }
  | {
      type: ActionType.UpdateTheme;
      value: ThemeState;
    }
  | {
      type: ActionType.UpdateHotkeys;
      value: boolean;
    }
  | {
      type: ActionType.UpdateControlIntialized;
      value: boolean;
    }
  | {
      type: ActionType.UpdateControl;
      value: ControlState;
    };

export type GlobalState = {
  mode: ModeState;
  theme: ThemeState;
  action: ActionState;
  story: string;
  rtl: boolean;
  source: boolean;
  control: ControlState;
  controlInitialized: boolean;
  width: number;
  hotkeys: boolean;
};

export type UpdateStory = (story: string) => void;

export type AddonProps = {
  dispatch: React.Dispatch<GlobalAction>;
  globalState: GlobalState;
};

export type StoryParameters = { [key: string]: any };

export type Args<P = { [key: string]: any }> = Partial<P>;

export interface ArgType<K = any> {
  control?: {
    name?: string;
    labels?: { [key: string]: string };
    type: ArgControlType;
    min?: number;
    max?: number;
    step?: number;
    [key: string]: any;
  };
  mapping?: { [key: string | number]: any };
  options?: unknown[];
  defaultValue?: K;
  description?: string;
  name?: string;
  action?: string;
  [key: string]: any;
}

export type ArgTypes<P = { [key: string]: any }> = {
  [key in keyof P]?: ArgType<P[key]>;
};

export type StoryProps = AddonProps & {
  parameters: StoryParameters;
  args: Args;
  argTypes: ArgTypes;
};

export type StoryDecorator<P = {}> = (
  Story: React.FC<Partial<P>>,
  context: StoryProps,
) => React.ReactElement;

export interface Meta extends KnownMeta {
  [key: string]: any;
}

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

type ReactNodeWithoutObject = React.ReactElement | string | number | boolean | null | undefined;

/** The browser's slice of the merged config; `toClientConfig` owns the keys. */
export type ClientConfig = Pick<Config, keyof ReturnType<typeof toClientConfig>>;

export type GlobalProvider = React.FC<{
  globalState: GlobalState;
  dispatch: React.Dispatch<GlobalAction>;
  config: ClientConfig;
  children: ReactNodeWithoutObject;
  storyMeta?: Meta;
}>;

export type SourceHeader = React.FC<{
  path: string;
  locStart: number;
  locEnd: number;
}>;

export type StoryTreeItem = {
  id: string;
  subId: string;
  name: string;
  isLinkable: boolean;
  isExpanded: boolean;
  isFocused: boolean;
  children: StoryTree;
};

export type StoryTree = StoryTreeItem[];

export type CLIParams = Partial<Config> & {
  theme?: ThemeState;
  config?: string;
};

export type Config = {
  stories: string | string[];
  defaultStory: string;
  storyOrder: StoryOrder;
  appendToHead: string;
  viteConfig?: string;
  host?: string;
  port: number;
  previewHost?: string;
  previewPort: number;
  hmrHost?: string;
  hmrPort?: number;
  outDir: string;
  base?: string;
  mode?: string;
  expandStoryTree?: boolean;
  noWatch: boolean;
  /** `false` or the legacy `"none"` disables opening the browser. */
  open: NonNullable<ServerOptions["open"]>;
  hotkeys: {
    fullscreen: string[];
    search: string[];
    nextStory: string[];
    previousStory: string[];
    nextComponent: string[];
    previousComponent: string[];
    control: string[];
    width: string[];
    rtl: string[];
    source: string[];
    darkMode: string[];
  };
  onDevServerStart: (serverUrl: string) => void;
  i18n: { [key: string]: string };
  addons: {
    control: {
      enabled: boolean;
      defaultState: ControlState;
    };
    theme: {
      enabled: boolean;
      defaultState: ThemeState;
    };
    mode: {
      enabled: boolean;
      defaultState: ModeState;
    };
    action: {
      enabled: boolean;
      defaultState: ActionState;
    };
    rtl: {
      enabled: boolean;
      defaultState: boolean;
    };
    source: {
      enabled: boolean;
      defaultState: boolean;
      themeLight: PrismTheme;
      themeDark: PrismTheme;
    };
    aesop: {
      enabled: boolean;
    };
    width: {
      enabled: boolean;
      options: { [key: string]: number };
      defaultState: number;
    };
  };
};

export type UserConfig = RecursivePartial<Config>;
export type StoryEntry = {
  storyId: string;
  componentName: string;
  namedExport: string;
  locStart: number;
  locEnd: number;
};
export type ParsedStoriesResult = {
  entry: string;
  /** `entry` joined to the directory it was read from, with forward slashes. */
  sourcePath: string;
  stories: StoryEntry[];
  exportDefaultProps: {
    title?: string;
    meta?: StoryMeta;
  };
  namedExportToMeta: { [key: string]: StoryMeta };
  namedExportToStoryName: { [key: string]: string };
  storyParams: { [key: string]: ParsedStoriesResult["exportDefaultProps"] };
  fileId: string;
  storySource: string;
};

export type EntryData = {
  [key: string]: ParsedStoriesResult;
};

export type MetaJson<M extends KnownMeta = KnownMeta> = {
  about: {
    homepage: string;
    github: string;
    version: number;
  };
  stories: { [key: string]: MetaJsonStory<M> };
};

export type MetaJsonStory<M extends KnownMeta = KnownMeta> = {
  name: string;
  levels: string[];
  meta: M;
  locStart: number;
  locEnd: number;
  filePath: string;
  namedExport: string;
};

/** A JSON-like literal read statically from story source. */
export type StaticValue =
  | string
  | number
  | boolean
  | null
  | StaticValue[]
  | { [key: string]: StaticValue };

export interface KnownMeta {
  iframed?: boolean;
  width?: "xsmall" | "small" | "medium" | "large" | (string & {}) | number;
  mockDate?: string;
  hotkeys?: boolean;
}

/** Story `meta` as parsed from source: known keys plus any static values. */
export type StoryMeta = KnownMeta & { [key: string]: StaticValue | undefined };
