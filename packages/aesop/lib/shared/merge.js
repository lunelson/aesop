/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
const isPlainObject = (value) => {
  if (value === null || typeof value !== "object") return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

/**
 * Deep-merges plain objects into a new object. Plain objects are copied, so
 * the result shares no plain-object branches with the inputs. Arrays and
 * non-plain values from later sources replace earlier ones; `undefined`
 * source values are skipped.
 *
 * @template T
 * @param {T} target
 * @param {...NoInfer<import("./types").RecursivePartial<T>>} sources
 * @returns {T}
 */
export default function merge(target, ...sources) {
  /** @type {Record<string, unknown>} */
  const result = {};
  for (const source of [target, ...sources]) {
    if (!isPlainObject(source)) continue;
    for (const [key, value] of Object.entries(source)) {
      if (value === undefined) continue;
      result[key] = isPlainObject(value)
        ? merge(/** @type {unknown} */ (result[key]), value)
        : value;
    }
  }
  return /** @type {T} */ (result);
}
