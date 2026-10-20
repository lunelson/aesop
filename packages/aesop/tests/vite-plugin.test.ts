import type { ResolvedConfig } from "vite";
import { test, expect, vi } from "vite-plus/test";

import { RESOLVED_GENERATED_LIST_ID } from "../lib/cli/stories/generate/generated-list-id.js";
import aesopPlugin from "../lib/cli/stories/vite-plugin.js";
import defaultConfig from "../lib/shared/default-config.js";
import { PACKAGE_ROOT } from "./package-root";

const loadList = async (command: ResolvedConfig["command"]) => {
  const plugin = aesopPlugin(
    { ...defaultConfig, stories: `${PACKAGE_ROOT}/tests/fixtures/broken/*.stories.tsx` },
    ".aesop",
  );
  (plugin.configResolved as (config: Pick<ResolvedConfig, "command">) => void)({ command });
  return (plugin.load as (id: string) => Promise<string>)(RESOLVED_GENERATED_LIST_ID);
};

test("a failing story discovery fails the build", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  await expect(loadList("build")).rejects.toThrow();
});

test("a failing story discovery shows the error page when serving", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  expect(await loadList("serve")).toContain("export const errorMessage =");
});
