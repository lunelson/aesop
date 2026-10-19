/**
 * The browser's slice of the merged config.
 * @param {import("../../../shared/types").Config} config
 * @returns {import("../../../shared/types").ClientConfig}
 */
export const toClientConfig = ({
  stories,
  addons,
  hotkeys,
  defaultStory,
  base,
  mode,
  i18n,
  expandStoryTree,
  storyOrder,
}) => ({ stories, addons, hotkeys, defaultStory, base, mode, i18n, expandStoryTree, storyOrder });

/**
 * Source text of a `storyOrder` function as an expression. Method shorthand
 * (`storyOrder(ids) {}`) is not an expression on its own.
 * @param {Function} fn
 */
const functionExpression = (fn) => {
  const source = fn.toString();
  return /^(async\s+)?(function\b|\(|[\w$]+\s*=>)/.test(source)
    ? `(${source})`
    : `Object.values({ ${source} })[0]`;
};

/**
 * @param {import("../../../shared/types").Config} config
 */
const getConfigImport = (config) => {
  const { storyOrder, ...rest } = toClientConfig(config);
  const order =
    typeof storyOrder === "function" ? functionExpression(storyOrder) : JSON.stringify(storyOrder);
  return `export let config = { ...${JSON.stringify(rest)}, storyOrder: ${order} };\n`;
};

export default getConfigImport;
