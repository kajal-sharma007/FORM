import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.FORM_TEST_URL || "http://127.0.0.1:3100";
const chromeChannel = process.env.PLAYWRIGHT_CHANNEL;

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: 75_000,
  expect: { timeout: 12_000 },
  reporter: [["list"],["json",{outputFile:"test-results/results.json"}]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    channel: chromeChannel,
    reducedMotion: "no-preference",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
    trace: "retain-on-failure",
  },
  webServer: process.env.FORM_TEST_URL ? undefined : {
    command: "npm run start",
    url: baseURL,
    reuseExistingServer: true,
    timeout: 20_000,
  },
});
