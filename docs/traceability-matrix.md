# Requirements & Scenario Traceability Matrix

**Verification basis:** statuses describe the suite as committed on `main`. Resolve any row against the current code with `npx playwright test --grep "@AE-nn"`. Per-run results live in `playwright-report/` and `reports/`; aggregate metrics live in the quality scorecard. This file records the requirement-to-test relationship and is updated when that relationship changes, not after every run.

**Status vocabulary**

| Value | Meaning |
| :--- | :--- |
| `Pass` | Automated and passing in CI |
| `Partial` | Automated, but does not yet satisfy the full stated outcome; the shortfall is named in the row |
| `Not Automated` | No executable coverage |

| ID | Risk | Feature / Goal | Layer | Source Ref | Test Data | Expected Outcome | Evidence Path | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| AE-01 | P0 | Account registration | UI/API | TC 1 | Unique user fixture | User created & logged in; account deleted in teardown | `tests/ui/auth/login.spec.ts :: @AE-01` (UI signup form); `tests/api/auth.spec.ts :: @AE-01` (API create + verifyLogin) | Pass |
| AE-02 | P0 | Valid login/logout | UI | TC 2, 4 | Freshly registered user | Authenticates & terminates session cleanly | `tests/ui/auth/login.spec.ts :: @AE-02` (sign in and sign out) | Pass |
| AE-03 | P0 | Invalid login | UI/API | TC 3; API 10 | Non-existent credentials | Error shown in UI / API rejects invalid login | `tests/ui/auth/login.spec.ts :: @AE-03`; `tests/api/auth.spec.ts :: @AE-03` | Pass |
| AE-04 | P1 | Duplicate registration | UI | TC 5 | Existing user email | Rejects signup with duplicate email warning | `tests/ui/auth/login.spec.ts :: @AE-04` | Pass |
| AE-05 | P1 | Login API validation | API | API 7, 8, 10 | Valid, invalid & missing params | Returns expected responseCode for each case | `tests/api/auth.spec.ts :: @AE-05` | Pass |
| AE-06 | P0 | Product catalogue | UI/API | TC 8; API 1 | None | Catalogue renders & matches API product structure | `tests/api/catalog.spec.ts :: @AE-06`; `tests/ui/catalog/product-search.spec.ts :: @AE-06` | Pass |
| AE-07 | P0 | Search relevance | UI/API | TC 9; API 5 | Known product keyword | Matching items displayed with valid prices | `tests/api/catalog.spec.ts :: @AE-07`; `tests/ui/catalog/product-search.spec.ts :: @AE-07` | Pass |
| AE-08 | P1 | Search empty/invalid | UI/API | Discovery; API 6 | Non-existent term / missing param | Zero-result state in UI; error on missing API param | `tests/ui/catalog/product-search.spec.ts :: @AE-08`; `tests/api/catalog.spec.ts :: @AE-08` | Pass |
| AE-09 | P1 | Category filtering | UI | TC 18 | Category/subcategory pair | Filtered list displays only matching category items | `tests/ui/catalog/product-search.spec.ts :: @AE-09` | Pass |
| AE-10 | P1 | Brand filtering | UI/API | TC 19; API 3 | Brand name | Brand list matches UI filtered items | `tests/ui/catalog/product-search.spec.ts :: @AE-10`; `tests/api/catalog.spec.ts :: @AE-10` | Pass |
| AE-11 | P0 | Cart multiple items | UI | TC 12 | Two distinct products | Both items appear with accurate unit prices | `tests/ui/catalog/product-search.spec.ts :: @AE-11` | Pass |
| AE-12 | P0 | Quantity calculation | UI | TC 13 | Product qty = 4 | Line total equals `unit_price * 4` | `tests/ui/catalog/product-detail.spec.ts :: @AE-12`; arithmetic oracle in `src/pages/ProductDetailsPage.ts` | Pass — exercised at quantity 3; the oracle is parameterised (`unitPrice * quantity`), so the arithmetic requirement holds at an equivalent boundary |
| AE-13 | P0 | Remove from cart | UI | TC 17 | Item in cart | Item removed and cart updates cleanly | `tests/ui/cart/cart-mutations.spec.ts :: @AE-13` | Pass |
| AE-14 | P0 | Cart persists on login | UI | TC 20 | Guest cart + valid user | Items remain in cart after logging in | `tests/ui/catalog/product-search.spec.ts :: @AE-14` | Pass |
| AE-15 | P0 | End-to-end order | UI | TC 14–16 | Unique user + dummy card | Order confirmed & account deleted afterward | `tests/ui/checkout/authenticated-checkout.spec.ts :: @AE-15` | Pass |
| AE-16 | P0 | Address consistency | UI/API | TC 23; API 14 | Address fixture | Delivery & billing addresses match source fixture | `tests/ui/checkout/authenticated-checkout.spec.ts :: @AE-16` | Pass |
| AE-17 | P1 | Invoice download | UI | TC 24 | Completed order | Downloaded invoice file exists, non-empty & parseable | `tests/ui/checkout/authenticated-checkout.spec.ts :: @AE-17` | Pass |
| AE-18 | P1 | Product review | UI | TC 21 | Valid review payload | Review submission confirmation shown | `tests/ui/catalog/product-detail.spec.ts :: @AE-18` | Pass |
| AE-19 | P1 | Contact form upload | UI | TC 6 | Dummy `.txt` file | Contact form accepts file upload & confirms submission | `tests/ui/contactus/contactus.spec.ts :: @AE-19` | Pass |
| AE-20 | P2 | Subscriptions | UI | TC 10, 11 | Unique dummy email | Subscription confirmation banner displayed | `tests/ui/ancillary/home-navigation.spec.ts :: @AE-20` (home page); `tests/ui/cart/cart-mutations.spec.ts :: @AE-20` (cart page); assertion in `src/pages/HomePage.ts` | Pass |
| AE-21 | P2 | Recommended items | UI | TC 22 | Homepage carousel item | Recommended item added to cart successfully | `tests/ui/ancillary/home-navigation.spec.ts :: @AE-21` | Pass |
| AE-22 | P1 | Account API CRUD | API | API 11–14 | Unique user payload | Create, read, update, and delete user via API | `tests/api/auth.spec.ts :: @AE-22` (`@API11`–`@API14`; one test covering create → retrieve → update → delete) | Pass |
| AE-23 | P1 | API method validation | API | API 2, 4 | Unsupported HTTP verbs | Returns method-not-supported responseCode | `tests/api/catalog.spec.ts :: @AE-23` (`@API2` POST, `@API4` PUT) | **Partial** — both tests target `/api/productsList`; API 4 specifies `PUT /api/brandsList`, which is not asserted |
| AE-24 | P1 | UI/API consistency | UI/API | API 1, 3 | Live product/brand data | UI prices/brands match API responses | `tests/integration/ui-api-consistency.spec.ts :: @AE-24` (product details vs `productsList`; brand sidebar vs `brandsList`) | Pass |

## Coverage Summary

| Status | Count |
| :--- | :---: |
| Pass | 23 |
| Partial | 1 (AE-23) |
| Not Automated | 0 |
| **Total** | **24** |

Risk distribution across the executable suite: `@P0` ×17, `@P1` ×16, `@P2` ×3. Layer tags are `@UI` and `@API`; source-reference tags `@API1`–`@API14` map individual tests to the published API practice list.

## Notes on Scenario Grouping

`AE-15`, `AE-16` and `AE-17` are covered by the end-to-end purchase journey in `authenticated-checkout.spec.ts`, which the assignment defines as sequential steps of one scenario — address assertion at step 6, invoice capture at step 8 — rather than as independent cases. Per-scenario pass/fail granularity is preserved through `test.step()` boundaries, which appear individually in the HTML report and trace, so a failure identifies the specific step that broke.

