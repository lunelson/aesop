import { findStoryFiles, parseStories } from "./parse/get-entry-data.js";

/**
 * @typedef {{ files: string[] } & (
 *   | { entryData: import("../../shared/types").EntryData; error?: undefined }
 *   | { entryData?: undefined; error: unknown }
 * )} StoryDiscoveryResult
 */

/** @param {unknown} message */
const printError = (message) => console.error("\x1b[31m%s", message);

/** @param {unknown} error */
export const printDiscoveryError = (error) => {
  printError("\nStory discovering failed:\n");
  printError(error);
  printError("\nMore info: https://github.com/lunelson/aesop#story-format");
};

/**
 * The current story set, shared by everything that needs it in one Vite run.
 * `getFiles` globs once; `get` parses those files once; `refresh` globs and
 * parses again. A failed parse is kept as `error` rather than thrown.
 *
 * @param {import("../../shared/types").Config["stories"]} stories
 * @param {import("../../shared/types").EntryData} [entryData] stories the
 *   caller already discovered
 */
export const createStoryDiscovery = (stories, entryData) => {
  /** @type {Promise<string[]> | undefined} */
  let files = entryData && Promise.resolve(Object.keys(entryData));
  /** @type {Promise<StoryDiscoveryResult> | undefined} */
  let latest = entryData && Promise.resolve({ files: Object.keys(entryData), entryData });

  const getFiles = () => (files ??= findStoryFiles(stories));

  /** @returns {Promise<StoryDiscoveryResult>} */
  const parse = async () => {
    const found = await getFiles();
    try {
      return { files: found, entryData: await parseStories([...found]) };
    } catch (error) {
      return { files: found, error };
    }
  };

  return {
    getFiles,
    get: () => (latest ??= parse()),
    refresh: () => {
      files = undefined;
      latest = parse();
      return latest;
    },
  };
};

/** @typedef {ReturnType<typeof createStoryDiscovery>} StoryDiscovery */
