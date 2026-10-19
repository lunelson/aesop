import { storyDelimiter, storyEncodeDelimiter } from "../naming-utils.js";

/**
 * @param entryData {import('../../../shared/types').EntryData}
 */
const getStoryList = (entryData) => {
  /** @type {string[]} */
  const lines = [];
  /** @type {{[key: string]: any}} */
  let storyParams = {};
  Object.keys(entryData).forEach((entry) => {
    storyParams = { ...storyParams, ...entryData[entry].storyParams };
  });

  Object.keys(entryData).forEach((entry) => {
    entryData[entry].stories.forEach(({ storyId, locStart, locEnd }) => {
      const component = storyId.replace(new RegExp(storyDelimiter, "g"), storyEncodeDelimiter);
      const meta = storyParams[storyId] ? `, meta: ${JSON.stringify(storyParams[storyId])}` : "";
      lines.push(
        `  ${JSON.stringify(storyId)}: { component: ${component}, locStart: ${locStart}, locEnd: ${locEnd}, entry: ${JSON.stringify(entry)}${meta} },`,
      );
    });
  });

  return `export let stories = {\n${lines.join("\n")}\n};`;
};

export default getStoryList;
