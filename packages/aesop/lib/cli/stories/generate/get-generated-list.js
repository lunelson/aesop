import getComponentsImport, { defaultComponents } from "./get-components-import.js";
import getConfigImport from "./get-config-import.js";
import getStoryImports from "./get-story-imports.js";
import getStoryList from "./get-story-list.js";
import getStorySource from "./get-story-source.js";

/**
 * Source of `virtual:generated-list`; `generated-list.d.ts` declares its
 * exports.
 * @param entryData {import('../../../shared/types').EntryData}
 * @param configFolder {string}
 * @param config {import("../../../shared/types").Config}
 * @param [root] {string} directory the entry paths are relative to
 */
const getGeneratedList = (entryData, configFolder, config, root = process.cwd()) => `
${getStoryImports(entryData, root)}
${getStoryList(entryData)}
${getConfigImport(config)}
${getComponentsImport(configFolder)}
${getStorySource(entryData, config.addons.source.enabled)}
export const errorMessage = "";
`;

/**
 * The same exports when story discovery fails, so the app can show the error.
 * @param errorMessage {string}
 * @param config {import("../../../shared/types").Config}
 */
export const getErrorList = (
  errorMessage,
  config,
) => `import { createElement, Fragment } from "react";
${getConfigImport(config)}
export const stories = {};
export const storySource = {};
export const errorMessage = ${JSON.stringify(errorMessage)};
${defaultComponents}`;

export default getGeneratedList;
