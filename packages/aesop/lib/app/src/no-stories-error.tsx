import { Link } from "./ui";

const NoStoriesError = ({ error }: { error: string }) => {
  console.log(error);
  return (
    <div className="aesop-error-content">
      <h1>SyntaxError when parsing stories ❌</h1>
      <pre>{error}</pre>
      <p>Check the terminal for more info.</p>
      <p>
        <Link href="https://github.com/lunelson/aesop#story-format">
          More information.
        </Link>
      </p>
      <p>
        <strong>Please restart Aesop after fixing this issue.</strong>
      </p>
      <p>
        <Link href="https://github.com/lunelson/aesop">Github</Link>
      </p>
      <p>
        <Link href="https://github.com/lunelson/aesop">Docs</Link>
      </p>
    </div>
  );
};

export default NoStoriesError;
