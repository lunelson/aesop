import parseSource from "../../lib/cli/stories/parse/parse-source.js";
import type { ParsedStoriesResult } from "../../lib/shared/types";

export const getOutput = (input: Partial<ParsedStoriesResult>): ParsedStoriesResult => ({
  entry: "file.js",
  sourcePath: "file.js",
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
  fn: (result: ParsedStoriesResult, parsed: ReturnType<typeof parseSource>) => void,
  filename = "foo.stories.js",
): ParsedStoriesResult => {
  const result = structuredClone(getOutput(input));
  fn(result, parseSource(code, filename));
  return result;
};
