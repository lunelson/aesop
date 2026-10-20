import { storyIdToTitle } from "../../shared/story-id";
import { ThemeState } from "../../shared/types";
import { getQuery as getQueryTheme } from "./addons/theme";
// a separate non-react script, to ensure this is executed asap
import debug from "./debug";
import config from "./get-config";
import { getQueryStory } from "./history";

const title = storyIdToTitle(getQueryStory(location.search, config.defaultStory));
debug(`Initial document.title: ${title}`);
document.title = `${title} | Aesop`;

const theme = getQueryTheme(location.search);
debug(`Initial theme state: ${theme}`);

if (theme === ThemeState.Auto) {
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    document.documentElement.setAttribute("data-theme", ThemeState.Dark);
  } else {
    document.documentElement.setAttribute("data-theme", ThemeState.Light);
  }
} else {
  document.documentElement.setAttribute("data-theme", theme);
}
