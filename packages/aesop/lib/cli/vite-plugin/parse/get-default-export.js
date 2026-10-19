import { propertyKey, staticObject, staticValue, unwrapTS } from "../static-value.js";

/** @typedef {import('../../../shared/types').StoryMeta} StoryMeta */

/**
 * @param {import("vite").ESTree.Program} program
 * @param {string} name
 * @returns {import("vite").ESTree.Expression | null | undefined}
 */
const findTopLevelInit = (program, name) => {
  for (const node of program.body) {
    const declaration = node.type === "ExportNamedDeclaration" ? node.declaration : node;
    if (declaration?.type !== "VariableDeclaration") continue;
    for (const declarator of declaration.declarations) {
      if (declarator.id.type === "Identifier" && declarator.id.name === name) {
        return declarator.init;
      }
    }
  }
  return undefined;
};

/**
 * Reads `title` and `meta` from `export default {...}`, including through an
 * identifier (`export default meta`) and TypeScript `as`/`satisfies`.
 *
 * @param {import('../../../shared/types').ParsedStoriesResult} result
 * @param {import('../parse-source.js').ParsedSource} parsed
 */
const getDefaultExport = (result, { program }) => {
  const exportDefault = program.body.find((node) => node.type === "ExportDefaultDeclaration");
  if (!exportDefault) return;
  try {
    let objNode = unwrapTS(exportDefault.declaration);
    if (objNode?.type === "Identifier") {
      objNode = unwrapTS(findTopLevelInit(program, objNode.name));
    }
    if (objNode?.type !== "ObjectExpression") return;
    for (const prop of objNode.properties) {
      if (prop.type !== "Property" || prop.computed) continue;
      const key = propertyKey(prop.key);
      if (key === "title") {
        const title = staticValue(prop.value);
        if (typeof title !== "string") throw new Error("Default title must be a string literal.");
        result.exportDefaultProps.title = title;
      } else if (key === "meta") {
        result.exportDefaultProps.meta = /** @type {StoryMeta} */ (staticObject(prop.value));
      }
    }
  } catch (e) {
    throw new Error(
      `Can't parse the default title and meta of ${result.entry}. Meta must be serializable and title a string literal.`,
      { cause: e },
    );
  }
};

export default getDefaultExport;
