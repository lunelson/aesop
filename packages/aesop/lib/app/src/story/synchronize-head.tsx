// copies the parent's <style>/<link> stylesheets into the iframe as
// document.head changes, mirrors rules CSS-in-JS writes through the CSSOM,
// and re-fires hotkey events from the iframe to the parent

import * as React from "react";

import { useFrame } from "./frame";
import { redirectKeyup, redirectKeydown } from "./redirect-events";
const CSS_ATTR = "data-mirrored-css";

/**
 * Keeps a copy of each parent-document stylesheet written through the CSSOM
 * in the iframe, with the same rule indexes as the source sheet.
 */
function createSheetMirror(iframeDocument: Document) {
  const mirrors = new WeakMap<CSSStyleSheet, CSSStyleSheet>();
  const isParentSheet = (sheet: CSSStyleSheet) => sheet.ownerNode?.ownerDocument === document;
  const mirrorOf = (sheet: CSSStyleSheet) => {
    let mirror = mirrors.get(sheet);
    if (!mirror) {
      const tag = iframeDocument.createElement("style");
      tag.setAttribute(CSS_ATTR, "");
      iframeDocument.head.appendChild(tag);
      mirror = tag.sheet as CSSStyleSheet;
      for (const rule of sheet.cssRules) mirror.insertRule(rule.cssText, mirror.cssRules.length);
      mirrors.set(sheet, mirror);
    }
    return mirror;
  };
  return {
    /** Mirrors sheets whose rules only exist in the CSSOM, not in their text. */
    mirrorExisting() {
      for (const sheet of document.styleSheets) {
        const owner = sheet.ownerNode;
        if (
          owner instanceof HTMLStyleElement &&
          !owner.textContent?.trim() &&
          sheet.cssRules.length
        ) {
          mirrorOf(sheet);
        }
      }
    },
    inserted(sheet: CSSStyleSheet, rule: string, index: number) {
      if (!isParentSheet(sheet)) return;
      if (mirrors.has(sheet)) mirrorOf(sheet).insertRule(rule, index);
      else mirrorOf(sheet);
    },
    deleted(sheet: CSSStyleSheet, index: number) {
      mirrors.get(sheet)?.deleteRule(index);
    },
  };
}

const SynchronizeHead = ({
  active,
  children,
  rtl,
}: {
  active: boolean;
  children: React.ReactNode;
  rtl: boolean;
}) => {
  const { window: storyWindow, document: iframeDocument } = useFrame();
  const syncHead = () => {
    if (!storyWindow) return;
    storyWindow.document.documentElement.setAttribute("dir", rtl ? "rtl" : "ltr");
    [...(document.head.children as any)].forEach((child) => {
      if (
        child.tagName === "STYLE" ||
        (child.tagName === "LINK" &&
          (child.getAttribute("type") === "text/css" || child.getAttribute("rel") === "stylesheet"))
      ) {
        const exists = [...(storyWindow.document.head.children as any)].some((el) => {
          if (el.tagName === "LINK") {
            return el.getAttribute("href") === child.getAttribute("href");
          }
          if (el.tagName === "STYLE") {
            return el.innerHTML === child.innerHTML;
          }
          return false;
        });
        if (exists) return;
        storyWindow.document.head.appendChild(child.cloneNode(true)) as HTMLStyleElement;
      }
    });
  };

  React.useEffect(() => {
    if (!active || iframeDocument === document) return;
    const mirror = createSheetMirror(iframeDocument);
    mirror.mirrorExisting();
    const proto = window.CSSStyleSheet.prototype;
    // oxlint-disable-next-line typescript/unbound-method
    const originalInsertRule = proto.insertRule;
    // oxlint-disable-next-line typescript/unbound-method
    const originalDeleteRule = proto.deleteRule;

    proto.insertRule = function (rule, index) {
      const inserted = originalInsertRule.call(this, rule, index);
      mirror.inserted(this, rule, inserted);
      return inserted;
    };
    proto.deleteRule = function (index) {
      originalDeleteRule.call(this, index);
      mirror.deleted(this, index);
    };

    return () => {
      proto.insertRule = originalInsertRule;
      proto.deleteRule = originalDeleteRule;
    };
  }, [active, iframeDocument]);

  React.useEffect(() => {
    if (active) {
      syncHead();
      iframeDocument?.addEventListener("keydown", redirectKeydown);
      iframeDocument?.addEventListener("keyup", redirectKeyup);
      const observer = new MutationObserver(() => syncHead());
      observer.observe(document.head, {
        subtree: true,
        characterData: true,
        childList: true,
      });
      return () => {
        observer && observer.disconnect();
        iframeDocument?.removeEventListener("keydown", redirectKeydown);
        iframeDocument?.removeEventListener("keyup", redirectKeyup);
      };
    }
    return;
  }, [active, rtl, iframeDocument]);
  return children;
};

export default SynchronizeHead;
