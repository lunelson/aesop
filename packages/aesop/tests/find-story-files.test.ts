import fs from "fs";
import path from "path";

import { afterAll, beforeAll, test, expect } from "vite-plus/test";

import { findStoryFiles } from "../lib/cli/stories/parse/get-entry-data.js";
import { PACKAGE_ROOT } from "./package-root";

const dir = `${PACKAGE_ROOT}/tests/find-story-files-tmp`;

beforeAll(() => {
  for (const file of ["src/a.stories.tsx", "node_modules/pkg/b.stories.tsx"]) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), "export const A = () => null;\n");
  }
});

afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

test("a broad story glob does not search node_modules", async () => {
  expect(await findStoryFiles(`${dir}/**/*.stories.tsx`)).toEqual([`${dir}/src/a.stories.tsx`]);
});
