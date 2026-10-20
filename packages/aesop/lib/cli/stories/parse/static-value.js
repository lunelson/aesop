/** @typedef {import("vite").ESTree.Node} Node */
/** @typedef {import("../../../shared/types").StaticValue} StaticValue */

/**
 * Strips TypeScript-only wrappers such as `as const` and `satisfies Meta`.
 * @param {Node | null | undefined} node
 * @returns {Node | null | undefined}
 */
export const unwrapTS = (node) => {
  while (
    node?.type === "TSAsExpression" ||
    node?.type === "TSSatisfiesExpression" ||
    node?.type === "TSNonNullExpression" ||
    node?.type === "TSTypeAssertion"
  ) {
    node = node.expression;
  }
  return node;
};

/**
 * Name of a non-computed object key: an identifier, a string, or a safe integer.
 * @param {Node} node
 * @returns {string | number}
 */
export const propertyKey = (node) => {
  if (node.type === "Identifier") return node.name;
  if (node.type === "Literal" && typeof node.value === "string") return node.value;
  if (node.type === "Literal" && typeof node.value === "number" && Number.isSafeInteger(node.value))
    return node.value;
  throw new Error("Invalid syntax is included.");
};

/**
 * Name in an export specifier: `export { a, b as "c" }`.
 * @param {import("vite").ESTree.ModuleExportName} node
 * @returns {string}
 */
export const exportedName = (node) => (node.type === "Literal" ? node.value : node.name);

/**
 * Evaluates a JSON-like literal: strings, numbers, booleans, null, negative
 * numbers, arrays and plain objects. Throws on anything else.
 *
 * @param {Node | null | undefined} node
 * @returns {StaticValue}
 */
export function staticValue(node) {
  node = unwrapTS(node);
  switch (node?.type) {
    case "Literal":
      if ("regex" in node || typeof node.value === "bigint") break;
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
    case "ObjectExpression":
      return staticObject(node);
  }
  throw new Error("Invalid value is included.");
}

/**
 * {@link staticValue} for an object literal.
 * @param {Node | null | undefined} node
 * @returns {{ [key: string]: StaticValue }}
 */
export function staticObject(node) {
  node = unwrapTS(node);
  if (node?.type !== "ObjectExpression") throw new Error("Invalid value is included.");
  /** @type {{ [key: string]: StaticValue }} */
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
