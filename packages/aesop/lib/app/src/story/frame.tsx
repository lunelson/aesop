import * as React from "react";
import { createPortal } from "react-dom";

const SRC_DOC = `<!DOCTYPE html><html><head><base target="_parent" /></head><body style="margin:0"><div id="root"></div></body></html>`;

type FrameContextValue = { document: Document; window: Window };

const FrameContext = React.createContext<FrameContextValue>({ document, window });

/** The document and window stories render into: the iframe's when framed. */
export const useFrame = () => React.useContext(FrameContext);

export const Frame = ({
  title,
  width,
  children,
}: {
  title: string;
  width: number;
  children: React.ReactNode;
}) => {
  const [frameDocument, setFrameDocument] = React.useState<Document | null>(null);
  const value = React.useMemo(
    () =>
      frameDocument?.defaultView
        ? { document: frameDocument, window: frameDocument.defaultView }
        : null,
    [frameDocument],
  );
  const root = frameDocument?.getElementById("root");
  return (
    <iframe
      title={title}
      className="aesop-iframe"
      srcDoc={SRC_DOC}
      style={{ width: width || "100%" }}
      onLoad={(event) => setFrameDocument(event.currentTarget.contentDocument)}
    >
      {value &&
        root &&
        createPortal(
          <FrameContext.Provider value={value}>
            <div className="frame-content">{children}</div>
          </FrameContext.Provider>,
          root,
        )}
    </iframe>
  );
};
