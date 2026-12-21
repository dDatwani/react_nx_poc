const nextJest = require("next/jest");

const config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testMatch: ["<rootDir>/apps/host/src/**/*.test.{ts,tsx}"],
};

module.exports = nextJest({ dir: "./apps/host" })(config);
