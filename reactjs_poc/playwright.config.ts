import { defineConfig } from "@playwright/test";

const hostOrigin = "http://127.0.0.1:" + (process.env.HOST_PORT || "3420");
const localRemote = "http://127.0.0.1:" + (process.env.REMOTE_PORT || "3421");
const remoteOrigin = process.env.CATALOG_REMOTE_ORIGIN || localRemote;

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: hostOrigin,
    channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL || undefined,
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "npm run start:remote",
      url: localRemote + "/federation/browser/remoteEntry.js",
    },
    {
      command: "npm run start:host",
      url: hostOrigin + "/reports",
      env: { CATALOG_REMOTE_ORIGIN: remoteOrigin },
    },
  ],
});
