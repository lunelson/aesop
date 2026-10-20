import { normalizeStoryId, storyIdLevels } from "../../shared/story-id";
import type { StoryOrder } from "../../shared/types";

// alphabetically sort stories but prefering "folders" over leaf nodes
const storySort = (a: string, b: string) => {
  const aParts = storyIdLevels(a);
  const bParts = storyIdLevels(b);
  const len = Math.min(aParts.length, bParts.length);
  for (let i = 0; i < len; i++) {
    if (aParts[i] !== bParts[i]) {
      if (!aParts[i + 1] && bParts[i + 1]) {
        return 1;
      }
      if (aParts[i + 1] && !bParts[i + 1]) {
        return -1;
      }
      if ([aParts[i], bParts[i]].sort()[0] === aParts[i]) {
        return -1;
      } else {
        return 1;
      }
    }
  }
  return 0;
};

export const sortStories = (stories: string[], storyOrder: StoryOrder) => {
  const initialSort = stories.sort(storySort);
  const configSort = Array.isArray(storyOrder) ? storyOrder : storyOrder(initialSort);
  const finalSort = new Set<string>();
  configSort.forEach((storyOrig) => {
    const story = normalizeStoryId(storyOrig);
    if (story.includes("*")) {
      const prefix = story.split("*")[0];
      initialSort.forEach((s) => {
        if (s.startsWith(prefix)) {
          finalSort.add(s);
        }
      });
    } else {
      if (!initialSort.includes(story)) {
        throw new Error(
          `Story "${storyOrig}" does not exist in your storybook. Please check your storyOrder config.`,
        );
      }
      finalSort.add(story);
    }
  });
  return [...finalSort];
};
