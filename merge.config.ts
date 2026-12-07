// Used only by `npx playwright merge-reports` in CI to combine the smoke and
// non-smoke blob reports into a single set of reports.
export default {
  testDir: "./tests",
  reporter: [
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["json", { outputFile: "reports/playwright-results.json" }],
    ["junit", { outputFile: "reports/junit-results.xml" }],
  ],
};
