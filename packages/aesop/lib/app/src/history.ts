import { createBrowserHistory } from "history";
import queryString from "query-string";

import {
  ModeState,
  ThemeState,
  type Config,
  type ControlState,
  type GlobalState,
} from "../../shared/types";
import debug from "./debug";

export const history =
  typeof document !== "undefined" ? createBrowserHistory() : (undefined as never);
export { Action } from "history";

type UrlConfig = Pick<Config, "addons" | "defaultStory">;

const AESOP_URL_KEYS = ["mode", "rtl", "source", "story", "theme", "width"] as const;
const AESOP_URL_KEY_SET: ReadonlySet<string> = new Set(AESOP_URL_KEYS);

export const getQueryStory = (locationSearch: string, defaultStory: string) =>
  (queryString.parse(locationSearch).story as string) || defaultStory;

export const getQueryTheme = (locationSearch: string, defaultTheme: ThemeState): ThemeState => {
  const theme = queryString.parse(locationSearch).theme as string;
  switch (theme) {
    case ThemeState.Light:
      return ThemeState.Light;
    case ThemeState.Dark:
      return ThemeState.Dark;
    case ThemeState.Auto:
      return ThemeState.Auto;
    default:
      return defaultTheme;
  }
};

export const applyThemeToDocument = (theme: ThemeState) => {
  if (theme === ThemeState.Auto) {
    document.documentElement.setAttribute(
      "data-theme",
      window.matchMedia("(prefers-color-scheme: dark)").matches
        ? ThemeState.Dark
        : ThemeState.Light,
    );
  } else {
    document.documentElement.setAttribute("data-theme", theme);
  }
};

const getQueryMode = (locationSearch: string, defaultMode: ModeState): ModeState => {
  const mode = queryString.parse(locationSearch).mode as string;
  switch (mode) {
    case ModeState.Full:
      return ModeState.Full;
    case ModeState.Preview:
      return ModeState.Preview;
    default:
      return defaultMode;
  }
};

const getQueryBoolean = (
  locationSearch: string,
  key: "rtl" | "source",
  defaultVal: boolean,
): boolean => {
  const urlVal = queryString.parse(locationSearch)[key];
  if (urlVal === "true") return true;
  if (urlVal === "false") return false;
  return defaultVal;
};

const getQueryWidth = (locationSearch: string, widthAddon: Config["addons"]["width"]): number => {
  const urlVal = queryString.parse(locationSearch).width;
  let res = 0;
  Object.keys(widthAddon.options).forEach((key) => {
    if (key === urlVal || parseInt(urlVal as string, 10) === widthAddon.options[key]) {
      res = widthAddon.options[key];
    }
  });
  return res !== 0 ? res : widthAddon.defaultState;
};

export const coerceString = (value: string, options?: any[]) => {
  if (options && options.some((option) => option === Number(value))) {
    return Number(value);
  }
  const isBoolean = value === "true" || value === "false";
  return isBoolean ? (value === "false" ? false : true) : value;
};

export const getQueryControl = (
  locationSearch: string,
  controlState: ControlState,
  activeStory?: string,
  defaultStory = "",
) => {
  const params = queryString.parse(locationSearch);
  const controls: ControlState = {};
  const urlStory = (params.story as string) || defaultStory;
  if (
    Object.keys(controlState).length === 0 ||
    (activeStory && urlStory && urlStory !== activeStory)
  ) {
    return controls;
  }
  Object.keys(params).forEach((paramKey) => {
    if (!paramKey.startsWith("arg-")) return;
    const argKey = paramKey.slice("arg-".length);
    if (!controlState[argKey]) return;
    const argValue = params[paramKey] as string;
    const argType = controlState[argKey].type;
    if (argType !== "action") {
      let realValue: any = argValue;
      switch (argType) {
        case "string":
        case "text":
        case "color":
        case "date":
          realValue = decodeURI(argValue);
          break;
        case "boolean":
          realValue = argValue === "true";
          break;
        case "range":
        case "number":
          realValue = parseFloat(argValue);
          break;
        case "complex":
          try {
            realValue = JSON.parse(decodeURI(argValue));
          } catch {
            return;
          }
          break;
        case "radio":
        case "inline-radio":
        case "select":
        case "background":
          realValue = coerceString(decodeURI(argValue), controlState[argKey].options);
          break;
        case "inline-check":
        case "multi-select":
        case "check":
          try {
            const parsed = JSON.parse(decodeURI(argValue));
            realValue =
              Array.isArray(parsed) && parsed.length
                ? parsed.map((v) => coerceString(String(v), controlState[argKey].options))
                : undefined;
          } catch {
            return;
          }
          break;
      }
      controls[argKey] = {
        ...controlState[argKey],
        value: realValue,
      };
    }
  });
  return controls;
};

export const getUrlState = (
  search: string,
  prevState: GlobalState | undefined,
  cfg: UrlConfig,
): GlobalState => {
  const story = getQueryStory(search, cfg.defaultStory);
  const sameStory = Boolean(prevState && prevState.story === story);
  const control: ControlState = {};
  if (prevState && sameStory) {
    const urlControls = getQueryControl(search, prevState.control, story, cfg.defaultStory);
    Object.keys(prevState.control).forEach((key) => {
      control[key] = {
        ...prevState.control[key],
        value: urlControls[key] ? urlControls[key].value : prevState.control[key].defaultValue,
      };
    });
  }
  return {
    theme: getQueryTheme(search, cfg.addons.theme.defaultState),
    mode: getQueryMode(search, cfg.addons.mode.defaultState),
    story,
    rtl: getQueryBoolean(search, "rtl", cfg.addons.rtl.defaultState),
    source: getQueryBoolean(search, "source", cfg.addons.source.defaultState),
    width: getQueryWidth(search, cfg.addons.width),
    control,
    action: [],
    controlInitialized: Boolean(prevState?.controlInitialized && sameStory),
    hotkeys: true,
  };
};

export const getHref = (
  params: Partial<GlobalState>,
  cfg: Pick<Config, "addons">,
  userQueryParams: { [key: string]: any } = {},
) => {
  const encodedParams: { [key: string]: any } = { ...userQueryParams };
  for (const key of AESOP_URL_KEYS) {
    const val = params[key];
    if (val === undefined) continue;
    const defaultVal = key === "story" ? "$$AESOP_unknown" : cfg.addons[key].defaultState;
    if (val !== defaultVal) {
      encodedParams[key] = val;
    }
  }
  if (params.control) {
    Object.keys(params.control).forEach((argKey) => {
      const arg = params.control![argKey];
      if (arg.type === "action") return;
      const rawValue =
        arg.value === undefined &&
        (arg.type === "check" || arg.type === "inline-check" || arg.type === "multi-select")
          ? []
          : arg.value;
      if (rawValue === undefined) return;
      const value = encodeURI(typeof rawValue === "string" ? rawValue : JSON.stringify(rawValue));
      try {
        const isValueDefault = JSON.stringify(arg.value) === JSON.stringify(arg.defaultValue);
        if (!isValueDefault && JSON.stringify(value) !== JSON.stringify(arg.defaultValue)) {
          encodedParams[`arg-${argKey}`] = value;
        }
      } catch (e) {}
    });
  }
  return `?${queryString.stringify(encodedParams)}`;
};

export const computeSearch = (
  globalState: GlobalState,
  currentSearch: string,
  cfg: UrlConfig,
): string | null => {
  const sameStory = getQueryStory(currentSearch, cfg.defaultStory) === globalState.story;
  if (sameStory && !globalState.controlInitialized) return null;
  const userQueryParams: { [key: string]: any } = {};
  if (sameStory) {
    const queryParams = queryString.parse(currentSearch);
    Object.keys(queryParams).forEach((key) => {
      if (!key.startsWith("arg-") && !AESOP_URL_KEY_SET.has(key)) {
        userQueryParams[key] = queryParams[key];
      }
    });
  }
  const href = getHref(
    {
      mode: globalState.mode,
      rtl: globalState.rtl,
      source: globalState.source,
      story: globalState.story,
      theme: globalState.theme,
      width: globalState.width,
      control: sameStory ? globalState.control : {},
    },
    cfg,
    userQueryParams,
  );
  return currentSearch !== href ? href : null;
};

export const modifyParams = (globalState: GlobalState, cfg: UrlConfig, replace = false) => {
  const href = computeSearch(globalState, location.search, cfg);
  if (href !== null) {
    debug(`Updating URL to ${href}`);
    if (replace) {
      history.replace(href);
    } else {
      history.push(href);
    }
  }
};
