/**
 * Maps Aesop's open settings onto Vite's `open` option. Aesop opens the
 * browser by default; `--no-open`, `open: false` and the legacy
 * `open: "none"` turn it off.
 *
 * @param {boolean | string | undefined} viteOpen
 * @param {boolean} enabled
 * @returns {boolean | string}
 */
export default function resolveOpen(viteOpen, enabled) {
  if (!enabled || viteOpen === false || viteOpen === "none") return false;
  return typeof viteOpen === "string" ? viteOpen : true;
}
