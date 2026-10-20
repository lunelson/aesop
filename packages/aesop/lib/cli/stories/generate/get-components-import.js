import fs from "fs";
import path from "path";

import debugFactory from "debug";

import parseSource from "../parse/parse-source.js";
import { exportedName } from "../parse/static-value.js";
import cleanupWindowsPath from "./cleanup-windows-path.js";

const debug = debugFactory("aesop:vite");

/**
 * @param {string} sourceCode
 * @param {string} filename
 * @returns {Set<string>}
 */
const getExportedNames = (sourceCode, filename) => {
  const names = new Set();
  for (const node of parseSource(sourceCode, filename).program.body) {
    if (node.type !== "ExportNamedDeclaration") continue;
    const declaration = node.declaration;
    if (declaration?.type === "VariableDeclaration") {
      for (const declarator of declaration.declarations) {
        if (declarator.id.type === "Identifier") names.add(declarator.id.name);
      }
    } else if (declaration?.id?.type === "Identifier") {
      names.add(declaration.id.name);
    }
    for (const specifier of node.specifiers) {
      names.add(exportedName(specifier.exported));
    }
  }
  return names;
};

const defaultProvider = `export const Provider = ({children}) => /*#__PURE__*/createElement(Fragment, null, children);\n`;
const defaultStorySourceHeader = `export const StorySourceHeader = ({ path }) => /*#__PURE__*/createElement('div', { style: { paddingTop: "2em" }}, /*#__PURE__*/createElement('code', { className: "aesop-code" }, path));\n`;
const defaultArgs = `export const args = {};\n`;
const defaultArgTypes = `export const argTypes = {};\n`;
export const defaultComponents = `${defaultProvider}${defaultStorySourceHeader}${defaultArgs}${defaultArgTypes}`;

/**
 * @param {string} configFolder
 */
const getComponents = (configFolder) => {
  const componentsPaths = [
    path.join(configFolder, "components.tsx"),
    path.join(configFolder, "components.ts"),
    path.join(configFolder, "components.jsx"),
    path.join(configFolder, "components.js"),
  ];
  const firstFoundComponentsPath = componentsPaths.find((componentsPath) =>
    fs.existsSync(componentsPath),
  );

  if (!firstFoundComponentsPath) {
    debug(`Custom components.{tsx,ts,jsx,js} not found.`);
    return defaultComponents;
  }

  const sourceCode = fs.readFileSync(firstFoundComponentsPath, "utf8");
  const filename = path.basename(firstFoundComponentsPath);

  firstFoundComponentsPath && debug(`${configFolder}/${filename} found.`);

  const exportedNames = getExportedNames(sourceCode, filename);
  const isProvider = exportedNames.has("Provider");
  const isStorySourceHeader = exportedNames.has("StorySourceHeader");
  const isArgs = exportedNames.has("args");
  const isArgTypes = exportedNames.has("argTypes");

  if (!isStorySourceHeader && !isProvider && !isArgs && !isArgTypes) {
    return `import '${cleanupWindowsPath(
      path.join(configFolder, filename),
    )}';\n${defaultComponents}`;
  }

  let output = "";
  const componentsPath = cleanupWindowsPath(path.join(configFolder, filename));

  if (isProvider) {
    debug(`Custom Provider found.`);
    output += `export { Provider } from '${componentsPath}';\n`;
  } else {
    debug(`Custom Provider not found. Returning the default.`);
    output += defaultProvider;
  }

  if (isStorySourceHeader) {
    debug(`Custom StorySourceHeader found.`);
    output += `export { StorySourceHeader } from '${componentsPath}';\n`;
  } else {
    debug(`Custom StorySourceHeader not found. Returning the default.`);
    output += defaultStorySourceHeader;
  }

  if (isArgs) {
    debug(`Global args found.`);
    output += `export { args } from '${componentsPath}';\n`;
  } else {
    debug(`Global args not found.`);
    output += defaultArgs;
  }

  if (isArgTypes) {
    debug(`Global argTypes found.`);
    output += `export { argTypes } from '${componentsPath}';\n`;
  } else {
    debug(`Global argTypes not found.`);
    output += defaultArgTypes;
  }

  return output;
};

export default getComponents;
