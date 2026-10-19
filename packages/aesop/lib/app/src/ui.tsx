import * as React from "react";
import { createPortal } from "react-dom";

import { Close } from "./icons";

export const Button = ({
  children,
  onClick,
  style,
  ...rest
}: {
  children: React.ReactNode;
  onClick: React.MouseEventHandler<HTMLButtonElement>;
  style?: React.CSSProperties;
  "aria-label"?: string;
}) => {
  return (
    <button
      className="aesop-button"
      onClick={onClick}
      style={style}
      aria-label={rest["aria-label"]}
      type="button"
    >
      {children}
    </button>
  );
};

export const Link = ({
  children,
  href,
  style,
}: {
  href: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) => {
  return (
    <a className="aesop-link" href={href} style={style}>
      {children}
    </a>
  );
};

export const Code = ({ children }: { children: React.ReactNode }) => {
  return <code className="aesop-code">{children}</code>;
};

const isOutside = (event: React.MouseEvent, element: Element) => {
  const rect = element.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
};

const ModalDialog = ({
  children,
  close,
  label,
  maxWidth,
}: {
  children: React.ReactNode;
  close: () => void;
  label: string;
  maxWidth: string;
}) => {
  const ref = React.useRef<HTMLDialogElement>(null);
  React.useLayoutEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="aesop-dialog"
      aria-label={label}
      data-testid="aesop-dialog"
      style={{ maxWidth }}
      onClose={() => close()}
      onClick={(event) => {
        // The modal is portalled out of an addon button; keep its clicks from
        // reaching that button's onClick through the React tree.
        event.stopPropagation();
        if (event.target === event.currentTarget && isOutside(event, event.currentTarget)) {
          close();
        }
      }}
    >
      <div
        style={{
          position: "absolute",
          insetInlineEnd: "-6px",
          top: "0px",
        }}
      >
        <Button
          onClick={() => close()}
          aria-label="Close modal"
          style={{
            height: "36px",
            width: "36px",
            borderColor: "transparent",
            boxShadow: "none",
          }}
        >
          <Close />
        </Button>
      </div>
      <div className="aesop-addon-modal-body">{children}</div>
    </dialog>
  );
};

export const Modal = ({
  children,
  close,
  isOpen,
  label,
  maxWidth = "40em",
}: {
  children: React.ReactNode;
  close: () => void;
  isOpen: boolean;
  label?: string;
  maxWidth?: string;
}) => {
  if (!isOpen) return null;
  return createPortal(
    <ModalDialog close={close} label={label || "Modal"} maxWidth={maxWidth}>
      {children}
    </ModalDialog>,
    document.body,
  );
};
