import { test, expect } from "vite-plus/test";

import getDefaultExport from "../../lib/cli/vite-plugin/parse/get-default-export.js";
import { parseWithFn, getOutput } from "./utils";

test("No default export", async () => {
  expect(parseWithFn(`const haha = true;`, {}, getDefaultExport)).toEqual(
    getOutput({
      exportDefaultProps: { title: undefined, meta: undefined },
    }),
  );
});

test("Get default export title", async () => {
  expect(parseWithFn(`export default { title: 'Title'}`, {}, getDefaultExport)).toEqual(
    getOutput({
      exportDefaultProps: { title: "Title", meta: undefined },
    }),
  );
});

test("Get default export meta", async () => {
  expect(
    parseWithFn(`export default { meta: { some: 'foo', flag: true } }`, {}, getDefaultExport),
  ).toEqual(
    getOutput({
      exportDefaultProps: {
        title: undefined,
        meta: { some: "foo", flag: true },
      },
    }),
  );
});

test("Get simple reference ", async () => {
  expect(
    parseWithFn(
      `const params = { meta: { some: 'foo', flag: true } }; export default params;`,
      {},
      getDefaultExport,
    ),
  ).toEqual(
    getOutput({
      exportDefaultProps: {
        title: undefined,
        meta: { some: "foo", flag: true },
      },
    }),
  );
});

test("Throw an error if default export is not serializable", async () => {
  expect(() => parseWithFn(`export default { title: () => true }`, {}, getDefaultExport)).toThrow(
    `Can't parse the default title and meta of file.js. Meta must be serializable and title a string literal.`,
  );
});

test("Unwrap satisfies on a referenced default export", async () => {
  expect(
    parseWithFn(
      `const meta = { title: "Title", meta: { a: 1 } } satisfies StoryDefault;\nexport default meta;`,
      {},
      getDefaultExport,
      "foo.stories.tsx",
    ),
  ).toEqual(getOutput({ exportDefaultProps: { title: "Title", meta: { a: 1 } } }));
});

test("Keep quotes and backslashes in meta strings as written", async () => {
  expect(
    parseWithFn(`export default { meta: { label: 'Say "hi" \\\\ bye' } }`, {}, getDefaultExport),
  ).toEqual(
    getOutput({ exportDefaultProps: { title: undefined, meta: { label: 'Say "hi" \\ bye' } } }),
  );
});

test("Ignore default exports that are not objects", async () => {
  expect(parseWithFn(`export default function Page() {}`, {}, getDefaultExport)).toEqual(
    getOutput({}),
  );
});

test("Title with as const and quoted keys", async () => {
  expect(
    parseWithFn(
      `export default { "title": "Quoted" as const, 'meta': { a: 1 } };`,
      {},
      getDefaultExport,
      "foo.stories.tsx",
    ),
  ).toEqual(getOutput({ exportDefaultProps: { title: "Quoted", meta: { a: 1 } } }));
});

test("Non-string title is rejected", async () => {
  expect(() => parseWithFn(`export default { title: 1 };`, {}, getDefaultExport)).toThrow(
    "Can't parse the default title and meta",
  );
});
