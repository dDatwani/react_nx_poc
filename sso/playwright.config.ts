import { readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";
import { defineConfig } from "@playwright/test";

function host(project: string, port: number) {
  const file = path.resolve(__dirname, "..", project, "apps/host/.env.example");
  const env = Object.fromEntries(
    Object.entries(parseEnv(readFileSync(file, "utf8"))).filter(([key]) =>
      key.startsWith("SSO_"),
    ),
  );
  return {
    command: `npm run start:host --workspace ${project}`,
    cwd: path.resolve(__dirname, ".."),
    url: `http://127.0.0.1:${port}/account`,
    env: { ...env, NEXT_POC_HOST_PORT: String(port), HOST_PORT: String(port) },
  };
}

export default defineConfig({
  testDir: ".",
  testMatch: "sso.spec.ts",
  timeout: 60_000,
  use: { channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL || undefined },
  webServer: [host("nextjs_poc", 3400), host("reactjs_poc", 3420)],
});
