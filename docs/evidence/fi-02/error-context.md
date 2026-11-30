# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui\catalog\fi-02-network-fault.spec.ts >> FI-02 controlled network fault @fault-injection >> products page fails to load when its document request is blocked
- Location: tests\ui\catalog\fi-02-network-fault.spec.ts:19:3

# Error details

```
Error: page.goto: net::ERR_CONNECTION_FAILED at https://automationexercise.com/products
Call log:
  - navigating to "https://automationexercise.com/products", waiting until "domcontentloaded"

```

# Test source

```ts
  1  | import { test, expect } from '../../../src/fixtures/testFixtures.js';
  2  | import { gotoAndVerify } from '../../../src/utils/navigation.js';
  3  | 
  4  | /**
  5  |  * FI-02 - controlled network fault injection (assignment section 12).
  6  |  *
  7  |  * Scope and safety: page.route() intercepts ONLY inside this test's own browser
  8  |  * context. No request to the live site is blocked outside it, no additional load
  9  |  * is generated, and no anti-bot control is touched or bypassed. The failure is
  10 |  * test-controlled by construction, so it must never be classified as a product
  11 |  * defect.
  12 |  *
  13 |  * Expected RCA: ENVIRONMENT_OR_NETWORK. The aborted request surfaces
  14 |  * "net::ERR_..." in the failure message, which the deterministic classifier in
  15 |  * tools/rca/analyze.ts matches directly - so this fault should classify correctly
  16 |  * even with no AI key present.
  17 |  */
  18 | test.describe('FI-02 controlled network fault @fault-injection', () => {
  19 |   test('products page fails to load when its document request is blocked', async ({ page }) => {
  20 |     // Baseline: the site is reachable and not serving an interstitial.
  21 |     await gotoAndVerify(page, '/');
  22 | 
  23 |     // Inject: block only the products document, only in this context.
  24 |     await page.route('**/products', (route) => route.abort('connectionfailed'));
  25 | 
  26 |     // Deliberately fails here - the abort surfaces net::ERR_CONNECTION_FAILED.
> 27 |     await page.goto('/products', { waitUntil: 'domcontentloaded' });
     |                ^ Error: page.goto: net::ERR_CONNECTION_FAILED at https://automationexercise.com/products
  28 | 
  29 |     // Never reached; present so the intended oracle is explicit in the evidence.
  30 |     await expect(page.getByRole('heading', { name: /all products/i })).toBeVisible();
  31 |   });
  32 | });
```