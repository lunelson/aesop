import fs from "fs";
import path from "path";

import { normalizePath } from "vite";
import { afterAll, beforeAll, test, expect } from "vite-plus/test";

import { projectReactAlias } from "../lib/cli/vite-base.js";
import { PACKAGE_ROOT } from "./package-root";

const dir = `${PACKAGE_ROOT}/tests/project-react-alias-tmp`;

beforeAll(() => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "package.json"), "{}\n");
  for (const name of ["react", "react-dom"]) {
    const pkg = path.join(dir, "node_modules", name);
    fs.mkdirSync(pkg, { recursive: true });
    fs.writeFileSync(
      path.join(pkg, "package.json"),
      `{ "name": "${name}", "version": "18.3.1" }\n`,
    );
  }
});

afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

test("React and its subpaths resolve to the project's copy, not Aesop's", () => {
  const alias = projectReactAlias(dir);
  const resolve = (id: string) => {
    const match = alias.find(({ find }) => (find as RegExp).test(id));
    return match ? id.replace(match.find, match.replacement) : id;
  };
  const modules = normalizePath(path.resolve(dir, "node_modules"));
  expect(resolve("react")).toBe(`${modules}/react`);
  expect(resolve("react/jsx-runtime")).toBe(`${modules}/react/jsx-runtime`);
  expect(resolve("react-dom/client")).toBe(`${modules}/react-dom/client`);
  expect(resolve("react-is")).toBe("react-is");
});
