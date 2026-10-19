import { config } from "virtual:generated-list";

import { Code, Link } from "./ui";

const NoStories = () => (
  <div className="aesop-error-content">
    <h1>No stories found</h1>
    <p>
      The configured glob pattern for stories is: <Code>{[config.stories].flat().join(", ")}</Code>.
    </p>
    <p>
      It can be changed through the{" "}
      <Link href="https://github.com/lunelson/aesop#configuration">configuration file</Link> or CLI
      flag <Code>--stories=your-glob</Code>.
    </p>
    <p>
      <Link href="https://github.com/lunelson/aesop">GitHub</Link>
    </p>
    <p>
      <Link href="https://github.com/lunelson/aesop">Docs</Link>
    </p>
  </div>
);

export default NoStories;
