import type { Story } from "@lunelson/aesop";
import { useEffect } from "react";

// Emulates a CSS-in-JS engine (Styletron, Emotion, styled-components):
// <style> elements are appended to the parent document head at runtime and
// rules are written through CSSStyleSheet.insertRule/deleteRule.
const runtimeSheet = (id: string, initialRule: string) => {
  let style = document.head.querySelector<HTMLStyleElement>(`style[data-css-in-js="${id}"]`);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("data-css-in-js", id);
    document.head.appendChild(style);
    style.sheet?.insertRule(initialRule);
  }
  return style.sheet as CSSStyleSheet;
};

const firstSheet = () =>
  runtimeSheet("first", ".runtime-styled { border-bottom-left-radius: 8px; }");
const secondSheet = () => runtimeSheet("second", ".second-sheet { color: rgb(0, 128, 0); }");

export const CssInJs: Story = () => {
  useEffect(() => {
    firstSheet();
    secondSheet();
  }, []);
  return (
    <>
      <h1>Runtime styles</h1>
      <button className="runtime-styled" data-testid="runtime-styled">
        Styled at runtime
      </button>
      <p className="second-sheet" data-testid="second-sheet">
        Styled by a second sheet
      </p>
      <p>
        <button
          data-testid="add"
          onClick={() => firstSheet().insertRule("h1 { background-color: pink; }", 0)}
        >
          add
        </button>
      </p>
      <p>
        <button
          data-testid="remove"
          onClick={() => {
            const sheet = firstSheet();
            sheet.deleteRule(
              [...sheet.cssRules].findIndex((rule) => rule.cssText.startsWith("h1")),
            );
          }}
        >
          remove
        </button>
      </p>
    </>
  );
};
