import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  {
    ignores: [
      "**/.next/**",
      "**/next-env.d.ts",
      "**/storybook-static/**",
      "**/playwright-report/**",
      "**/test-results/**",
      "**/coverage/**",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    files: ["apps/*/next.config.js", "jest.config.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  { settings: { next: { rootDir: ["apps/host", "apps/remote"] } } },
];

export default config;
