import type { Page } from "@playwright/test";

const MAX_QUEUE_FULL_NAVIGATION_ATTEMPTS = 3;
const QUEUE_FULL_RETRY_DELAY_MS = 9_000;

type ExternalPageBlock = "queue-full" | "interstitial" | null;

async function detectExternalPageBlock(page: Page): Promise<ExternalPageBlock> {
  const title = await page.title().catch(() => "");
  const bodySnippet = await page
    .locator("body")
    .innerText({ timeout: 9000 })
    .catch(() => "");

  if (
    /this website is under heavy load\s*\(queue full\)/i.test(title) ||
    /this website is under heavy load\s*\(queue full\)/i.test(bodySnippet)
  ) {
    return "queue-full";
  }

  if (
    /one moment, please/i.test(title) ||
    /one moment, please/i.test(bodySnippet) ||
    /checking your browser/i.test(bodySnippet)
  ) {
    return "interstitial";
  }

  return null;
}

export async function assertNoInterstitialBlock(page: Page): Promise<void> {
  const block = await detectExternalPageBlock(page);

  if (block === "queue-full") {
    throw new Error(
      "EXTERNAL_QUEUE_FULL: Target site returned its temporary queue-full page.",
    );
  }

  if (block === "interstitial") {
    throw new Error(
      "EXTERNAL_INTERSTITIAL_BLOCK: Target site served anti-bot challenge screen before application load.",
    );
  }
}

export async function gotoAndVerify(
  page: Page,
  path: string = "/",
): Promise<void> {
  for (
    let attempt = 1;
    attempt <= MAX_QUEUE_FULL_NAVIGATION_ATTEMPTS;
    attempt += 1
  ) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const block = await detectExternalPageBlock(page);

    if (block === "queue-full") {
      if (attempt < MAX_QUEUE_FULL_NAVIGATION_ATTEMPTS) {
        await page.waitForTimeout(QUEUE_FULL_RETRY_DELAY_MS);
        continue;
      }

      throw new Error(
        `EXTERNAL_QUEUE_FULL: Target site still returned its temporary queue-full page after ${MAX_QUEUE_FULL_NAVIGATION_ATTEMPTS} navigation attempts.`,
      );
    }

    if (block === "interstitial") {
      throw new Error(
        "EXTERNAL_INTERSTITIAL_BLOCK: Target site served anti-bot challenge screen before application load.",
      );
    }

    return;
  }
}
