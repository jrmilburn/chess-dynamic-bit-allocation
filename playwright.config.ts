import { defineConfig } from "@playwright/test";

export default defineConfig({
  testMatch: "**/tests/*.spec.ts",
  use: {
    baseURL: "http://localhost:3188",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "npm start",
    url: "http://localhost:3188",
    reuseExistingServer: true,
  },
});
