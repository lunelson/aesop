import { test, expect } from "vite-plus/test";

import { getFileId, kebabCase, storyIdToMeta, storyIdToTitle } from "../lib/shared/story-id.js";

test("kebabCase", () => {
  expect(kebabCase("ChampsÉlysées")).toBe("champs-élysées");
  expect(kebabCase("our-animals--mammals")).toBe("our-animals--mammals");
  expect(kebabCase("the quick brown fox")).toBe("the-quick-brown-fox");
  expect(kebabCase("the-quick-brown-fox")).toBe("the-quick-brown-fox");
  expect(kebabCase("the_quick_brown_fox")).toBe("the-quick-brown-fox");
  expect(kebabCase("theQuickBrownFox")).toBe("the-quick-brown-fox");
  expect(kebabCase("thequickbrownfox")).toBe("thequickbrownfox");
  expect(kebabCase("theQUICKBrownFox")).toBe("the-quick-brown-fox");
});

test("getFileId is the filename up to the first dot, whatever the story suffix", () => {
  expect(getFileId("src/button.stories.tsx")).toBe("button");
  expect(getFileId("src/hello.show.tsx")).toBe("hello");
  expect(getFileId("src/widget.v2.stories.tsx")).toBe("widget");
});

test("storyIdToMeta and storyIdToTitle read levels from the ID", () => {
  expect(storyIdToMeta("our-animals--mammals--big-dog")).toEqual({
    name: "Big dog",
    levels: ["Our animals", "Mammals"],
  });
  expect(storyIdToTitle("our-animals--big-dog")).toBe("Big dog - Our animals");
  expect(storyIdToTitle("")).toBe("");
});
