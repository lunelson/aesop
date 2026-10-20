import { parseSync } from "vite";

/**
 * @typedef {object} ParsedSource
 * @property {import("vite").ESTree.Program} program
 * @property {(offset: number) => number} lineAt 1-based line of a UTF-16 offset
 */

/**
 * Parses a story module with Oxc. `.ts`/`.tsx` files parse as TSX, everything
 * else as JSX.
 *
 * @param {string} code
 * @param {string} filename
 * @returns {ParsedSource}
 */
export default function parseSource(code, filename) {
  const lang = /\.[cm]?tsx?$/.test(filename) ? "tsx" : "jsx";
  const { program, errors } = parseSync(filename, code, {
    lang,
    sourceType: "module",
    preserveParens: false,
  });
  if (errors.length > 0) {
    console.log(`\n${errors.map((error) => error.codeframe ?? error.message).join("\n")}`);
    throw new SyntaxError(`${errors[0].message} in ${filename}`);
  }

  const lineStarts = [0];
  for (let i = 0; i < code.length; i++) {
    if (code.charCodeAt(i) === 10) lineStarts.push(i + 1);
  }
  /** @param {number} offset */
  const lineAt = (offset) => {
    let low = 0;
    let high = lineStarts.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (lineStarts[mid] <= offset) low = mid;
      else high = mid - 1;
    }
    return low + 1;
  };

  return { program, lineAt };
}
