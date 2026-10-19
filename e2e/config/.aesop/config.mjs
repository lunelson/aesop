export default {
  stories: ["src/**/*.show.{js,jsx,ts,tsx}", "src/specific-file.custom.tsx"],
  viteConfig: "aesop-vite.config.js",
  appendToHead: `<style>.append {color: green}</style>`,
  storyOrder: () => ["specific*", "Hello*"],
  expandStoryTree: true,
};
