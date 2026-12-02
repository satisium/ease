import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    settings: {
      react: {
        version: "19.2.8",
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  {
    files: [
      "app/**/*.{ts,tsx,js,jsx,mjs}",
      "components/**/*.{ts,tsx,js,jsx,mjs}",
      "config/**/*.{ts,tsx,js,jsx,mjs}",
      "core/**/*.{ts,tsx,js,jsx,mjs}",
      "hooks/**/*.{ts,tsx,js,jsx,mjs}",
      "lib/**/*.{ts,tsx,js,jsx,mjs}",
    ],
    ignores: ["lib/env.ts", "lib/csp.mjs"],
    rules: {
      "no-restricted-properties": [
        "error",
        {
          object: "process",
          property: "env",
          message:
            "Read environment variables through `@/lib/env` instead of raw `process.env`.",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".kilo/**",
    ".source/**",
    "playwright-report/**",
    "test-results/**",
    "coverage/**",
  ]),
]);

export default eslintConfig;
