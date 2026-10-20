/**
 * @param entryData {import('../../../shared/types').EntryData}
 */
const getStoryList = (entryData) => {
  /** @type {string[]} */
  const lines = [];
  /** @type {import('../../../shared/types').ParsedStoriesResult["storyParams"]} */
  let storyParams = {};
  Object.keys(entryData).forEach((entry) => {
    storyParams = { ...storyParams, ...entryData[entry].storyParams };
  });

  Object.keys(entryData).forEach((entry) => {
    entryData[entry].stories.forEach(({ storyId, componentName, locStart, locEnd }) => {
      const meta = storyParams[storyId] ? `, meta: ${JSON.stringify(storyParams[storyId])}` : "";
      lines.push(
        `  ${JSON.stringify(storyId)}: { component: ${componentName}, locStart: ${locStart}, locEnd: ${locEnd}, entry: ${JSON.stringify(entry)}${meta} },`,
      );
    });
  });

  return `export let stories = {\n${lines.join("\n")}\n};`;
};

export default getStoryList;
