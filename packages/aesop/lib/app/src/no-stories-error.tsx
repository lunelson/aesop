import { Link } from "./ui";

const NoStoriesError = ({ error }: { error: string }) => (
  <div className="aesop-error-content">
    <h1>Story discovery failed ❌</h1>
    <pre>{error}</pre>
    <p>Check the terminal for more info. This page reloads once the story files are fixed.</p>
    <p>
      <Link href="https://github.com/lunelson/aesop#story-format">Story format docs</Link>
    </p>
  </div>
);

export default NoStoriesError;
