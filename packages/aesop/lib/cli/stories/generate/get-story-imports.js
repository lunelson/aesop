import { appModules } from "../../get-app-root.js";

const IDENTIFIER = /^[\p{ID_Start}$_][\p{ID_Continue}$\u200C\u200D]*$/u;

/**
 * @param entryData {import('../../../shared/types').EntryData}
 */
const getStoryImports = (entryData) => {
  let storyImports = `import { lazy, createElement, Fragment } from "react";\n`;
  storyImports += `import composeEnhancers from "${appModules.composeEnhancers}";\n`;

  Object.keys(entryData).forEach((entry) => {
    const source = JSON.stringify(entryData[entry].sourcePath);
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
