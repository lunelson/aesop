import type { Story } from "@lunelson/aesop";
import { useEffect } from "react";

// Emulates a CSS-in-JS engine (Styletron, Emotion, styled-components):
// a <style> element is appended to the parent document head at runtime and
// rules are written through CSSStyleSheet.insertRule.
const useRuntimeStyle = () => {
  useEffect(() => {
    if (document.head.querySelector("style[data-css-in-js]")) return;
    const style = document.createElement("style");
    style.setAttribute("data-css-in-js", "");
    document.head.appendChild(style);
    style.sheet?.insertRule(
      ".runtime-styled { border-bottom-left-radius: 8px; }",
    );
  }, []);
};

export const CssInJs: Story = () => {
  useRuntimeStyle();
  return (
    <>
      <h1>Runtime styles</h1>
      <button className="runtime-styled" data-testid="runtime-styled">
        Styled at runtime
      </button>
      <p>
        <button
          data-testid="add"
          onClick={() => {
            const sheet = new CSSStyleSheet();
            sheet.insertRule(`h1 { background-color: pink; }`);
          }}
        >
          add
        </button>
      </p>
      <p>
        <button
          data-testid="remove"
          onClick={() => {
            const sheet = new CSSStyleSheet();
            sheet.deleteRule(
              document.head.querySelectorAll("style[data-debug-css]").length -
                1,
            );
          }}
        >
          remove
        </button>
      </p>
    </>
  );
};
