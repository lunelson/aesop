import * as React from "react";
import type { GlobalAction, GlobalState } from "../../shared/types";

type AesopContextValue = {
  globalState: GlobalState;
  dispatch: React.Dispatch<GlobalAction>;
};

// In dev, Vite can serve this module twice: once from the app root and once
// inside the pre-bundled package that user stories import. A registry keyed on
// globalThis keeps a single context instance across both copies.
const CONTEXT_KEY = Symbol.for("@lunelson/aesop/context");
const registry = globalThis as typeof globalThis & {
  [CONTEXT_KEY]?: React.Context<AesopContextValue>;
};

export const Context: React.Context<AesopContextValue> = (registry[
  CONTEXT_KEY
] ??= React.createContext<AesopContextValue>(undefined as never));

export const useAesopContext = () =>
  React.useContext<AesopContextValue>(Context);
