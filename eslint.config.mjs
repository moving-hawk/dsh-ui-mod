/**
 * ESLint flat config for the TypeScript sources and the Node tooling/tests.
 *
 * Generated artifacts (`client.js`, `index.js`) and the preview are ignored:
 * they are build output, checked by `tools/build.mjs --check` instead.
 */
import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

const TYPESCRIPT_FILES = ["src/**/*.ts"];
const NODE_FILES = ["tools/**/*.mjs", "test/**/*.mjs"];

/** Rules shared by both source layers. */
const QUALITY_RULES = {
  eqeqeq: "error",
  "prefer-const": "error",
};

export default [
  {
    ignores: ["client.js", "index.js", "preview.html", "node_modules/**"],
  },
  {
    files: TYPESCRIPT_FILES,
    ...js.configs.recommended,
    languageOptions: {
      ...js.configs.recommended.languageOptions,
      globals: { ...globals.browser },
    },
    rules: {
      ...js.configs.recommended.rules,
      ...QUALITY_RULES,
    },
  },
  ...tseslint.configs.recommended.map((config) => ({ ...config, files: TYPESCRIPT_FILES })),
  {
    files: TYPESCRIPT_FILES,
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      ...QUALITY_RULES,
    },
  },
  {
    files: NODE_FILES,
    ...js.configs.recommended,
    languageOptions: {
      ...js.configs.recommended.languageOptions,
      ecmaVersion: 2024,
      sourceType: "module",
      globals: { ...globals.node },
    },
    rules: {
      ...js.configs.recommended.rules,
      ...QUALITY_RULES,
    },
  },
  {
    // Tests install a minimal browser DOM globally; allow its names in that layer.
    files: ["test/**/*.mjs"],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
  },
];
