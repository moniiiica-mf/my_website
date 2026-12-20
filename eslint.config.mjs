import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Legacy MonicaLLM kept as a reference only.
    "personal-llm/**",
  ]),
  {
    rules: {
      // Uploaded images are served from our own route; plain <img> is intended.
      "@next/next/no-img-element": "off",
    },
  },
]);

export default eslintConfig;
