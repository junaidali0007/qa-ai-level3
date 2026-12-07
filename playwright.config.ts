import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 50_000,
  expect: {
    timeout: 10_000,
  },
  // On CI each suite (smoke, non-smoke) writes a blob report; the workflow
  // merges them into one HTML/JSON/JUnit set using merge.config.ts.
  reporter: process.env.CI
    ? [
        ["list"],
        [
          "blob",
          { outputDir: `blob-report/${process.env.BLOB_NAME ?? "run"}` },
        ],
      ]
    : [
        ["list"],
        ["html", { outputFolder: "playwright-report", open: "never" }],
        ["json", { outputFile: "reports/playwright-results.json" }],
        ["junit", { outputFile: "reports/junit-results.xml" }],
      ],
  use: {
    baseURL: process.env.BASE_URL || "https://automationexercise.com",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 15_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    /*  {
    name: 'Microsoft Edge',
    use: { ...devices['Desktop Edge'], channel: 'msedge' },
  }, */
  ],
});
