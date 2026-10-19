import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    sortImports: true,
    sortPackageJson: true,
    ignorePatterns: [
      "pnpm-lock.yaml",
      "**/build/**",
      "**/typings-for-build/**",
      "**/test-results/**",
      "**/playwright-report/**",
      "**/__snapshots__/**",
      "packages/aesop/tests/fixtures/**",
    ],
  },
  test: {
    include: ["packages/aesop/tests/**/*.test.ts"],
    env: {
      IMPORT_ROOT: "packages/aesop",
    },
  },
  lint: {
    plugins: ["oxc", "typescript", "unicorn", "react"],
    categories: {
      correctness: "error",
    },
    env: {
      builtin: true,
      browser: true,
      node: true,
    },
    ignorePatterns: [
      "**/build/**",
      "**/typings-for-build/**",
      "**/test-results/**",
      "packages/aesop/lib/cli/deps/**",
      "packages/aesop/tests/fixtures/**",
    ],
    rules: {
      // covered by tsconfig noUnusedLocals / noUnusedParameters
      "no-unused-vars": "off",
      "no-unused-expressions": "off",
      "no-useless-escape": "off",
      "react/purity": "off",
      "react/refs": "off",
      "react/set-state-in-effect": "off",
      // its autofix drops dependencies, which changes when effects re-run
      "react-hooks/exhaustive-deps": "off",
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
});
