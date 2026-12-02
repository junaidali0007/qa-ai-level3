import { expect, test } from "@playwright/test";
import { gotoAndVerify } from "../../src/utils/navigation.js";

test.describe("External queue handling", () => {
  test("retries navigation when the site returns its queue-full page", async ({
    page,
  }) => {
    let navigationAttempts = 0;
    await page.route("**/queue-test", async (route) => {
      navigationAttempts += 1;
      await route.fulfill({
        contentType: "text/html",
        body:
          navigationAttempts === 1
            ? "<h2>This website is under heavy load (queue full)</h2>"
            : "<h1>Products</h1>",
      });
    });

    await gotoAndVerify(page, "https://queue-test.example/queue-test");

    expect(navigationAttempts).toBe(2);
    await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();
  });

  test("fails clearly after the queue-full page persists through retries", async ({
    page,
  }) => {
    let navigationAttempts = 0;
    await page.route("**/queue-test", async (route) => {
      navigationAttempts += 1;
      await route.fulfill({
        contentType: "text/html",
        body: "<h2>This website is under heavy load (queue full)</h2>",
      });
    });

    let errorMessage: string | undefined;
    try {
      await gotoAndVerify(page, "https://queue-test.example/queue-test");
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }
      errorMessage = error.message;
    }

    expect(navigationAttempts).toBe(3);
    expect(errorMessage).toContain("EXTERNAL_QUEUE_FULL");
    expect(errorMessage).toContain("3 navigation attempts");
  });
});
