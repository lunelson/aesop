import traverse from "@babel/traverse";
import getAst from "../../lib/cli/vite-plugin/get-ast.js";
import type { ParsedStoriesResult } from "../../lib/shared/types";

export const getOutput = (
  input: Partial<ParsedStoriesResult>,
): ParsedStoriesResult => ({
  entry: "file.js",
  stories: [],
  namedExportToMeta: {},
  namedExportToStoryName: {},
  storyParams: {},
  fileId: "file",
  storySource: "",
  ...input,
  exportDefaultProps: {
    title: undefined,
    meta: undefined,
    ...input.exportDefaultProps,
  },
});

export const parseWithFn = (
  code: string,
  input: Partial<ParsedStoriesResult>,
  fn: any,
  visitor: string,
  filename = "foo.stories.js",
): ParsedStoriesResult => {
  const end = structuredClone(getOutput(input));
  (traverse as any)(getAst(code, filename) as any, {
    [visitor]: fn.bind(this, end),
  });
  return end;
};
