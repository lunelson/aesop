import { staticValue, unwrapTS } from "../static-value.js";

/**
 * Collects `Story.storyName = "..."` and `Story.meta = {...}` assignments.
 *
 * @param {import('../../../shared/types').ParsedStoriesResult} result
 * @param {import('../parse-source.js').ParsedSource} parsed
 */
const getStorynameAndMeta = (result, { program }) => {
  for (const statement of program.body) {
    if (statement.type !== "ExpressionStatement") continue;
    const expression = /** @type {any} */ (statement.expression);
    const left = expression.left;
    if (
      expression.type !== "AssignmentExpression" ||
      left.type !== "MemberExpression" ||
      left.computed ||
      left.object.type !== "Identifier"
    ) {
      continue;
    }
    const storyExport = left.object.name;
    const right = unwrapTS(expression.right);
    if (left.property.name === "storyName") {
      if (right.type !== "Literal" || typeof right.value !== "string") {
        throw new Error(`${storyExport}.storyName in ${result.entry} must be a string literal.`);
      }
      result.namedExportToStoryName[storyExport] = right.value;
    } else if (left.property.name === "meta") {
      if (right.type !== "ObjectExpression") {
        throw new Error(`${storyExport}.meta in ${result.entry} must be an object expression.`);
      }
      try {
        result.namedExportToMeta[storyExport] = staticValue(right);
      } catch (e) {
        throw new Error(`${storyExport}.meta in ${result.entry} must be serializable.`, {
          cause: e,
        });
      }
    }
  }
};

export default getStorynameAndMeta;
