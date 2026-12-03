import { storyIdToTitle } from "../../shared/story-id";
// a separate non-react script, to ensure this is executed asap
import debug from "./debug";
import config from "./get-config";
import { applyThemeToDocument, getQueryStory, getQueryTheme } from "./history";

const title = storyIdToTitle(getQueryStory(location.search, config.defaultStory));
debug(`Initial document.title: ${title}`);
document.title = `${title} | Aesop`;

const theme = getQueryTheme(location.search, config.addons.theme.defaultState);
debug(`Initial theme state: ${theme}`);
applyThemeToDocument(theme);
