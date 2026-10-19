import * as React from "react";

import type { AddonProps } from "../../shared/types";

// In dev, Vite can serve this module twice: once from the app root and once
// inside the pre-bundled package that user stories import. A registry keyed on
// globalThis keeps a single context instance across both copies.
const CONTEXT_KEY = Symbol.for("@lunelson/aesop/context");
const registry = globalThis as typeof globalThis & {
  [CONTEXT_KEY]?: React.Context<AddonProps>;
};

export const Context: React.Context<AddonProps> = (registry[CONTEXT_KEY] ??=
  React.createContext<AddonProps>(undefined as never));

export const useAesopContext = () => React.useContext<AddonProps>(Context);
