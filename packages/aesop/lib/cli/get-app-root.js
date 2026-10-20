import path from "path";
import { fileURLToPath } from "url";

const getAppRoot = () => path.join(path.dirname(fileURLToPath(import.meta.url)), "../app");

/** App modules the CLI imports into generated or instrumented code, relative to the app root. */
export const appModules = {
  composeEnhancers: "/src/story/compose-enhancers",
  storyHmr: "/src/story/story-hmr",
};

export default getAppRoot;
