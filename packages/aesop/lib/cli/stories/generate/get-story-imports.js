import path from "path";

import cleanupWindowsPath from "./cleanup-windows-path.js";

const IDENTIFIER = /^[\p{ID_Start}$_][\p{ID_Continue}$\u200C\u200D]*$/u;

/**
 * @param entryData {import('../../../shared/types').EntryData}
 * @param root {string} directory the entry paths are relative to
 */
const getStoryImports = (entryData, root) => {
  let storyImports = `import { lazy, createElement, Fragment } from "react";\n`;
  storyImports += `import composeEnhancers from "/src/story/compose-enhancers";\n`;

  Object.keys(entryData).forEach((entry) => {
    const source = JSON.stringify(cleanupWindowsPath(path.join(root, entry)));
    entryData[entry].stories.forEach(({ componentName, namedExport }) => {
      if (!IDENTIFIER.test(componentName)) {
        throw new Error(
          `Story "${namedExport}" in ${entry} can't be encoded as "${componentName}".`,
        );
      }
      storyImports += `\nconst ${componentName} = lazy(() => import(${source}).then((module) => ({ default: composeEnhancers(module, ${JSON.stringify(namedExport)}) })));`;
    });
  });

  return storyImports;
};

export default getStoryImports;
