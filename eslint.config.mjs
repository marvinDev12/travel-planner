import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

// Complexity limits are review signals (warnings), not merge blockers.
// Do not split cohesive code just to satisfy a number.
const maintainability = {
  complexity: ["warn", 10],
  "max-depth": ["warn", 3],
  "max-params": ["warn", 4],
  "max-lines": ["warn", { max: 300, skipBlankLines: true, skipComments: true }],
  "max-lines-per-function": ["warn", { max: 50, skipBlankLines: true, skipComments: true }],
};

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  { files: ["**/*.{ts,tsx}"], ignores: ["**/*.test.{ts,tsx}"], rules: maintainability },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
