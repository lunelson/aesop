const TS_WRAPPERS = new Set([
  "TSAsExpression",
  "TSSatisfiesExpression",
  "TSNonNullExpression",
  "TSTypeAssertion",
]);

/**
 * Strips TypeScript-only wrappers such as `as const` and `satisfies Meta`.
 * @param {any} node
 * @returns {any}
 */
export const unwrapTS = (node) => {
  while (node && TS_WRAPPERS.has(node.type)) node = node.expression;
  return node;
};

/**
 * Name of a non-computed object key: an identifier, a string, or a safe integer.
 * @param {any} node
 * @returns {string | number}
 */
export const propertyKey = (node) => {
  if (node.type === "Identifier") return node.name;
  if (node.type === "Literal" && typeof node.value === "string") return node.value;
  if (node.type === "Literal" && Number.isSafeInteger(node.value)) return node.value;
  throw new Error("Invalid syntax is included.");
};

/**
 * Evaluates a JSON-like literal: strings, numbers, booleans, null, negative
 * numbers, arrays and plain objects. Throws on anything else.
 *
 * @param {any} node
 * @returns {unknown}
 */
export function staticValue(node) {
  node = unwrapTS(node);
  switch (node?.type) {
    case "Literal":
      if (node.regex || typeof node.value === "bigint") break;
      return node.value;
    case "UnaryExpression":
      if (
        node.operator === "-" &&
        node.argument.type === "Literal" &&
        typeof node.argument.value === "number"
      ) {
        return -node.argument.value;
      }
      break;
    case "ArrayExpression":
      return node.elements.map(staticValue);
    case "ObjectExpression": {
      /** @type {Record<string | number, unknown>} */
      const value = {};
      for (const property of node.properties) {
        if (
          property.type !== "Property" ||
          property.kind !== "init" ||
          property.computed ||
          property.method ||
          property.shorthand
        ) {
          throw new Error("Invalid syntax is included.");
        }
        value[propertyKey(property.key)] = staticValue(property.value);
      }
      return value;
    }
  }
  throw new Error("Invalid value is included.");
}
