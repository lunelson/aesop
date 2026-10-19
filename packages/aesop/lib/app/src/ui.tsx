import * as React from "react";
import {
  DialogOverlay as RawDialogOverlay,
  DialogContent as RawDialogContent,
} from "./dialog";
import { Close } from "./icons";

// Type definitions for the dialog components from the bundled @reach/dialog
interface DialogOverlayProps {
  isOpen?: boolean;
  onDismiss?: () => void;
  children?: React.ReactNode;
  "data-testid"?: string;
}

interface DialogContentProps {
  "aria-label"?: string;
  "data-testid"?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const DialogOverlay = RawDialogOverlay as React.FC<DialogOverlayProps>;
const DialogContent = RawDialogContent as React.FC<DialogContentProps>;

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
  return (
    <DialogOverlay
      isOpen={isOpen}
      onDismiss={() => close()}
      data-testid="aesop-dialog-overlay"
    >
      <DialogContent
        aria-label={label || "Modal"}
        data-testid="aesop-dialog"
        style={{ maxWidth }}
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
      </DialogContent>
    </DialogOverlay>
  );
};
