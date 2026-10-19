/**
 * Maps Aesop's `open` setting onto Vite's `open` option. Aesop opens the
 * browser by default; `--no-open`, `open: false` and the legacy
 * `open: "none"` (in either Aesop's or Vite's config) turn it off.
 *
 * @param {boolean | string | undefined} viteOpen
 * @param {boolean | string} enabled
 * @returns {boolean | string}
 */
export default function resolveOpen(viteOpen, enabled) {
  if (!enabled || enabled === "none" || viteOpen === false || viteOpen === "none") return false;
  return typeof viteOpen === "string" ? viteOpen : true;
}
