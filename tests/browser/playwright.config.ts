import { defineConfig } from "@playwright/test";
import { BASE_URL } from "./home-assistant.ts";

export default defineConfig({
  testDir: ".",
  globalSetup: "./setup.ts",
  outputDir: "/out",
  reporter: "list",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: true,
  use: {
    baseURL: BASE_URL,
    timezoneId: "America/Toronto",
    screenshot: "only-on-failure",
  },
});
