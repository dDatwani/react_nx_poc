import { defineConfig } from "@playwright/test";

const hostOrigin =
  "http://127.0.0.1:" + (process.env.NEXT_POC_HOST_PORT || "3400");
const remoteOrigin =
  "http://127.0.0.1:" + (process.env.NEXT_POC_REMOTE_PORT || "3401");

export default defineConfig({
  testDir: "./e2e",
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: hostOrigin,
    channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL || undefined,
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "npm run start:remote",
      url: remoteOrigin + "/_next/static/chunks/remoteEntry.js",
    },
    {
      command: "npm run start:host",
      // Prime the server-side federation import before parallel browser tests.
      url: hostOrigin + "/catalog",
    },
  ],
});
