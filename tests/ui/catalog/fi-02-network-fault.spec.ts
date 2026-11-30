import { test, expect } from '../../../src/fixtures/testFixtures.js';
import { gotoAndVerify } from '../../../src/utils/navigation.js';

/**
 * FI-02 - controlled network fault injection (assignment section 12).
 *
 * Scope and safety: page.route() intercepts ONLY inside this test's own browser
 * context. No request to the live site is blocked outside it, no additional load
 * is generated, and no anti-bot control is touched or bypassed. The failure is
 * test-controlled by construction, so it must never be classified as a product
 * defect.
 *
 * Expected RCA: ENVIRONMENT_OR_NETWORK. The aborted request surfaces
 * "net::ERR_..." in the failure message, which the deterministic classifier in
 * tools/rca/analyze.ts matches directly - so this fault should classify correctly
 * even with no AI key present.
 */
test.describe('FI-02 controlled network fault @fault-injection', () => {
  test('products page fails to load when its document request is blocked', async ({ page }) => {
    // Baseline: the site is reachable and not serving an interstitial.
    await gotoAndVerify(page, '/');

    // Inject: block only the products document, only in this context.
    await page.route('**/products', (route) => route.abort('connectionfailed'));

    // Deliberately fails here - the abort surfaces net::ERR_CONNECTION_FAILED.
    await page.goto('/products', { waitUntil: 'domcontentloaded' });

    // Never reached; present so the intended oracle is explicit in the evidence.
    await expect(page.getByRole('heading', { name: /all products/i })).toBeVisible();
  });
});