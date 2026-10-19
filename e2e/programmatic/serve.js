import serve from "@lunelson/aesop/serve";

await serve({
  port: 61105,
  host: "127.0.0.1",
  storyOrder: ["hello--world", "hello--ayo"],
});
