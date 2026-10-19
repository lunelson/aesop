import type { Story } from "@lunelson/aesop";
import { linkTo } from "@lunelson/aesop";

import Context from "./context";

export const World: Story = () => {
  return (
    <>
      <Context />
      <h1>Hello World</h1>
      <button id="btn" onClick={linkTo("hello--linked")}>
        Go to Linked Story
      </button>
    </>
  );
};

export const Linked: Story = () => {
  return <h2>Linked Story</h2>;
};
