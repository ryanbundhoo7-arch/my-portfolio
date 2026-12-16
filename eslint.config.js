// ESLint config for JS/TS projects graded on the node:bare runner image. The
// runner lints with this exact file, and the project ships the same bytes so a
// local `npx eslint .` matches the grade.
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["**/tests_hbtn/"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    // `eslint-disable` comments don't switch rules off.
    linterOptions: { noInlineConfig: true },
  },
);
