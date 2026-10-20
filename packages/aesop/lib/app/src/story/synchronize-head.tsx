// Rendered inside the story iframe: copies the parent's <style>/<link>
// stylesheets into the iframe as document.head changes, mirrors rules
// CSS-in-JS writes through the CSSOM, and re-fires hotkey events from the
// iframe to the parent

import * as React from "react";

import { useFrame } from "./frame";
import { redirectKeyup, redirectKeydown } from "./redirect-events";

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

const SynchronizeHead = ({ children, rtl }: { children: React.ReactNode; rtl: boolean }) => {
  const { document: iframeDocument } = useFrame();
  const syncHead = () => {
    iframeDocument.documentElement.setAttribute("dir", rtl ? "rtl" : "ltr");
    [...(document.head.children as any)].forEach((child) => {
      if (
        child.tagName === "STYLE" ||
        (child.tagName === "LINK" &&
          (child.getAttribute("type") === "text/css" || child.getAttribute("rel") === "stylesheet"))
      ) {
        const exists = [...(iframeDocument.head.children as any)].some((el) => {
          if (el.tagName === "LINK") {
            return el.getAttribute("href") === child.getAttribute("href");
          }
          if (el.tagName === "STYLE") {
            return el.innerHTML === child.innerHTML;
          }
          return false;
        });
        if (exists) return;
        iframeDocument.head.appendChild(child.cloneNode(true)) as HTMLStyleElement;
      }
    });
  };

  React.useEffect(() => {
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
  }, [iframeDocument]);

  React.useEffect(() => {
    syncHead();
    iframeDocument.addEventListener("keydown", redirectKeydown);
    iframeDocument.addEventListener("keyup", redirectKeyup);
    const observer = new MutationObserver(() => syncHead());
    observer.observe(document.head, {
      subtree: true,
      characterData: true,
      childList: true,
    });
    return () => {
      observer.disconnect();
      iframeDocument.removeEventListener("keydown", redirectKeydown);
      iframeDocument.removeEventListener("keyup", redirectKeyup);
    };
  }, [rtl, iframeDocument]);
  return children;
};

export default SynchronizeHead;
