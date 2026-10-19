import merge from "../../../shared/merge.js";
import { getEncodedStoryName, storyDelimiter, titleToFileId, kebabCase } from "../naming-utils.js";
import { exportedName } from "../static-value.js";

const TYPE_ONLY_DECLARATIONS = new Set(["TSTypeAliasDeclaration", "TSInterfaceDeclaration"]);

/**
 * Turns every value export into a story.
 *
 * @param {import('../../../shared/types').ParsedStoriesResult} result
 * @param {import('../parse-source.js').ParsedSource} parsed
 */
const getNamedExports = (
  {
    fileId,
    exportDefaultProps,
    namedExportToMeta,
    namedExportToStoryName,
    storyParams,
    stories,
    entry,
  },
  { program, lineAt },
) => {
  /**
   * @param {import("vite").ESTree.Span} namedExportDeclaration
   * @param {string} namedExport
   * @returns {import('../../../shared/types').StoryEntry} result
   */
  const namedExportToStory = (namedExportDeclaration, namedExport) => {
    if (namedExport.includes("__")) {
      throw new Error(
        `Story named ${namedExport} can't contain "__". It's reserved for internal encoding. Please rename this export.`,
      );
    }

    let storyNamespace = fileId;
    if (exportDefaultProps && exportDefaultProps.title) {
      storyNamespace = titleToFileId(exportDefaultProps.title);
    }
    const storyName = namedExportToStoryName[namedExport]
      ? namedExportToStoryName[namedExport]
      : namedExport;
    const storyId = `${kebabCase(
      storyNamespace,
    )}${storyDelimiter}${storyDelimiter}${kebabCase(storyName)}`;
    // attach default meta to each story
    if (exportDefaultProps && exportDefaultProps.meta) {
      storyParams[storyId] = exportDefaultProps;
    }
    // add and merge story specific meta
    if (namedExportToMeta[namedExport]) {
      storyParams[storyId] = merge(storyParams[storyId], {
        meta: namedExportToMeta[namedExport],
      });
    }
    const componentName = getEncodedStoryName(kebabCase(storyNamespace), kebabCase(storyName));
    const story = {
      storyId,
      componentName,
      namedExport,
      locStart: lineAt(namedExportDeclaration.start),
      locEnd: lineAt(namedExportDeclaration.end),
    };
    return story;
  };

  for (const node of program.body) {
    if (node.type !== "ExportNamedDeclaration" || node.exportKind === "type") continue;
    const declaration = node.declaration;
    if (declaration) {
      // Inline exports, such as: export const Story = () => <h1>Export List</h1>;
      if (
        TYPE_ONLY_DECLARATIONS.has(declaration.type) ||
        ("declare" in declaration && declaration.declare)
      ) {
        continue;
      }
      if (declaration.type === "VariableDeclaration") {
        for (const declarator of declaration.declarations) {
          if (declarator.id.type !== "Identifier") {
            throw new Error(`Named export in ${entry} must be variable, class or function.`);
          }
          stories.push(namedExportToStory(declaration, declarator.id.name));
        }
      } else if (
        (declaration.type === "ClassDeclaration" || declaration.type === "FunctionDeclaration") &&
        declaration.id
      ) {
        stories.push(namedExportToStory(declaration, declaration.id.name));
      } else {
        throw new Error(`Named export in ${entry} must be variable, class or function.`);
      }
    } else {
      // Export lists, such as: export { story, story as storyRenamed };
      for (const specifier of node.specifiers) {
        if (specifier.exportKind === "type") continue;
        stories.push(namedExportToStory(specifier, exportedName(specifier.exported)));
      }
    }
  }
};

export default getNamedExports;
