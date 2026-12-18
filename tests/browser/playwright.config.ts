import { defineConfig } from "@playwright/test";
import { BASE_URL } from "./home-assistant.ts";

export default defineConfig({
  testDir: ".",
  // "npm run screenshots" runs screenshots.ts instead of the tests.
  testMatch: process.env.SCREENSHOTS ? "screenshots.ts" : "*.spec.ts",
  globalSetup: "./setup.ts",
  outputDir: "/out",
  reporter: "list",
  // The test files share one Home Assistant and its made-up light.
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: true,
  use: {
    baseURL: BASE_URL,
    timezoneId: "America/Toronto",
    screenshot: "only-on-failure",
  },
});
