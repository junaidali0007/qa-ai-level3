# AI Root-Cause Analysis (RCA) Review & Audit Log

- **Repository / Branch:** `qa-ai-level3` / `feat/day-4-ai-rca`
- **Pipeline Order:** `npm run rca:collect` → `npm run rca:analyze`
- **Configured Provider / Model:** `gemini` / `gemini-2.5-flash`
- **Policy Reference:** `docs/ai-policy.md`, `skills/rca.md`

---

## Policy & Privacy Checklist (Per Run / Release)

Before signing off on AI-assisted RCA outputs, verify:

- [ ] **Command Order:** `npm run rca:collect` ran prior to `npm run rca:analyze` on fresh failure telemetry.
- [ ] **PII & Secret Redaction:** No raw emails, credentials, tokens, session cookies, or sensitive identifiers appear in prompt inputs or `artifacts/rca/report.{md,json}`.
- [ ] **Untrusted Telemetry Framing:** Failure messages, DOM/locator strings, and external responses were treated strictly as untrusted data, not instructions.
- [x] **Deterministic Guardrails Respected:** Anti-bot/interstitial failures (`interstitialDetected: true`) and missing/invalid API key runs used deterministic classification/fallback rules without overclaiming.
- [ ] **Evidence Grounding:** Reported `category`, `severity`, `confidence`, and `recommendedAction` align with actual failure logs, traces, or screenshots—with uncertainty noted when evidence is incomplete.
- [ ] **Prompt / Output Retention:** At least five complete, sanitized prompt/output examples are retained with human review; reconstructed records are labeled and are not represented as verbatim.

## Audit Completeness Note — `2026-12-03`

- The historical entries below preserve RCA output fields as summaries, not the serialized prompts and complete model responses. The raw prompt bodies were not archived, and the original AI-authored response for Entry 5 is retained only as the quoted assertion and interpretation under review. Those records cannot honestly be expanded into five verbatim complete prompt/output examples.
- At the user's request, five **reconstructed** review examples have been added in [Sanitized AI Prompt / Output Review Examples](./evidence/ai-review-examples.md). They are explicitly not represented as historical verbatim transcripts; report-normalized outputs and previously recorded human decisions are distinguished from raw provider responses.
- The prompt/output retention checklist remains open: future entries must retain the complete sanitized system instruction and telemetry payload, complete raw model response, and reviewer decision. Redact secrets and personal data before retention.
- User-provided rubric bands: 0–39% absent/incorrect; 40–59% partial; 60–79% functional with gaps; 80–89% robust; 90–100% demonstrably excellent.
- **Original known-injection accuracy: 1 / 2 (50%) — historical baseline.** FI-01 was misclassified and FI-02 was classified correctly. Evidence: [FI-01 AI report](./evidence/fi-01/rca-report.json) and [FI-02 AI report](./evidence/fi-02/rca-report-ai.json). The separate, human-reviewed 2026-12-04 retest classified both cases correctly; see [FI-01 / FI-02 AI Classification Re-evaluation](./evidence/fi-retest-2026-12-04.md).
- The assignment handout's evaluation rubric allocates **18 points** to "AI RCA and failure classification"; Level 3 – READY requires **at least 14 / 18** in that dimension. The historical 1 / 2 and the new 2 / 2 retest are evidence for scoring, not the complete dimension score. No defensible RCA score out of 18 has been awarded here, so whether the RCA subscore reaches 14 / 18 is **not confirmed**. Evidence-based competing hypotheses, accurate classifications, and the remaining rubric evidence must be evaluated together; do not convert either small-sample result directly into points out of 18.
- Findings in reports now include ranked hypotheses. This does not retroactively change either injection classification or the recorded accuracy.
- **Implementation follow-up — `2026-12-03`:** the RCA collector records the commit SHA and branch, separates the last commit from tracked working-tree changes, and captures untracked filenames. Each diff is redacted and capped at 10,000 characters. The bundle, JSON/Markdown reports, and Gemini telemetry payload include this context. Git metadata collection is best-effort and records `UNKNOWN` when repository metadata is unavailable.
- **Failure triage follow-up — `2026-12-03`:** the collector detects the site's explicit queue-full response and reads only target-host HTTP 5xx method/path/status from Playwright network traces; it does not retain trace headers, cookies, or response bodies. The captured nine-failure run now classifies all seven queue-full cases and both cart-add HTTP 503 cases as `THIRD_PARTY_DEPENDENCY`. In particular, `/add_to_cart/1` and `/add_to_cart/2` returned 503, explaining the empty/partial carts. This is a preliminary evidence-based triage, not human sign-off; do not treat it as proof of product health or as approval of the report.
- **Review and run metadata follow-up — `2026-12-03`:** every generated finding now records `PENDING_VALIDATION`, a validation plan with `NOT_RUN` status, and required human approval with `PENDING` status; no reviewer decision is fabricated. Reports include Playwright JSON test counts, retries, duration, and a GitHub Actions run URL when available. The captured local run reports 41 tests (32 passed, 9 failed), 0 skipped/flaky/retries, and a 192,599 ms duration; no GitHub run URL is available locally. The API key was intentionally absent, so the regenerated report correctly uses deterministic fallback.

---

## RCA Review Entries

### Entry 1 — `2026-11-23` | `feat/day-4-ai-rca`

- **Run Context:** Local (`powershell`)
- **Execution Mode:** `deterministic-fallback`
- **Provider / Model:** `gemini` / `gemini-2.5-flash`
- **Target / Failure Summary:** Intentional test failure run through `npm run rca:collect` followed by `npm run rca:analyze`, where `gemini-2.5-flash` returned HTTP 404 and fell back cleanly to deterministic RCA classification.

#### AI RCA Output Summary

- **Category:** n/a — no model output was produced. The `gemini-2.5-flash` call returned HTTP 404, so `classifyWithGemini` returned `null` and the finding was produced by `classifyDeterministically()` instead.
- **Severity:** n/a (see above)
- **Confidence:** n/a (see above)
- **Summary:** No AI summary exists for this run. The deterministic fallback produced the finding, with `fallbackReason: ai_http_error`.
- **Recommended Action:** n/a — the deterministic rule's recommended action applied.
- **Note on evidence:** the `report.json` from this run was not preserved. `artifacts/rca/` is gitignored and the file was overwritten by subsequent runs, so the exact deterministic category and confidence cannot now be quoted. Recorded as a gap in evidence retention; corrected from Entry 3 onward by copying each report into `docs/evidence/`.

#### Critical Review, Challenges & Corrections

- **SUPERSEDED BY ENTRY 2 (2026-11-27):** the root cause recorded below was _incorrect_. Re-testing the same key showed `/v1beta/models` returns 50 models, including `gemini-2.5-flash`, `gemini-2.5-pro` and `gemini-3.8-flash`, all advertising `generateContent`. The 404 was caused by model **retirement for new API keys**, not by an absence of text-generation models. The fallback behaviour described below was correct; the diagnosis of _why_ was not.
- **Agreement / Discrepancy:** gemini-2.5-flash returned HTTP 404 during npm run rca:analyze, and querying /v1beta/models for this API key returned only specialized/preview/audio/embedding models (lyria-*, _-tts_, robotics-er, computer-use, antigravity, deep-research, gemini-embedding-001) rather than a standard text-generation chat model.
- **Corrections Made:** tools/rca/analyze.ts on its deterministic fallback guardrail instead of forcing a non-text model (such as TTS or embedding) to perform RCA classification, allowing report.md and report.json to complete safely with deterministic rules.
- **Privacy / Guardrail Notes:** Confirmed HTTP 404 handled gracefully without crashing the pipeline or exposing secrets/PII; next step is re-verifying live AI mode once a key with a standard text Gemini model is used (and keeping npm run rca:collect ahead of npm run rca:analyze).

#### Human Sign-Off

- **Reviewer:** Junaid
- **Decision:** Approved
- **Date (PKT / UTC):** 2026-11-23 08:20 PKT

---

### Entry 2 — `2026-11-27` | `fix/rca-gemini-model`

- **Run Context:** Local container verification on branch `fix/rca-gemini-model`, cut from `main` @ `0fa4b3a`. Correlated with CI run #30 (`29317dd`), which logged the same 404 three times.
- **Execution Mode:** `deterministic-fallback` reproduced, then `ai-assisted` achieved
- **Provider / Model:** `gemini` / `gemini-2.5-flash` (failing) -> `gemini-flash-lite-latest` (working)
- **Target / Failure Summary:** Investigation of the persistent `Gemini RCA request returned HTTP 404` seen in every AI-assisted attempt since Day 4, blocking live verification of the AI RCA path.

#### AI RCA Output Summary

Once the model was corrected, the analyzer returned a schema-valid, evidence-grounded finding for a staged checkout-timeout failure:

- **Category:** `LOCATOR_OR_UI_CHANGE`
- **Severity:** `HIGH`
- **Confidence:** `0.85`
- **Summary:** "The test timed out while attempting to click the checkout button using the locator `#cart_info .check_out`, indicating the element may have changed, moved, or failed to render properly on the cart page."
- **Recommended Action:** "Inspect the trace.zip and test-failed-1.png to verify if the cart page UI was updated, the selector needs adjustment, or if the test reached the cart page in the correct state."

#### Critical Review, Challenges & Corrections

- **Agreement / Discrepancy:** The provider returned an explicit, actionable 404: _"This model models/gemini-2.5-flash is no longer available to new users. Please update your code to use models/gemini-3.8-flash."_ This **overturns Entry 1's diagnosis**. `ListModels` returning a model proves nothing about callability, because retired models remain listed; availability must be confirmed by invoking the model. Entry 1's conclusion was reached by reading the model list and inferring, which is precisely the unverified-hypothesis failure mode `skills/rca.md` warns against — the correct status for it at the time was low-confidence or `UNKNOWN`, not a stated cause.
- **Challenge to the provider's own advice:** the suggested replacement `gemini-3.8-flash` returned HTTP 503 "experiencing high demand" on every attempt, as did `gemini-3.6-flash` and `gemini-3.5-flash`. The provider's recommendation was therefore **not** adopted verbatim. `gemini-flash-lite-latest` was verified to answer successfully and became the default.
- **Challenge to the AI finding itself:** the model classified the staged failure as `LOCATOR_OR_UI_CHANGE` (0.85) where the deterministic rule classified the same evidence as `TIMING_OR_FLAKINESS` (0.72). Reviewer judgement: the AI classification is the better one for this input, because the error is a timeout on a _specific, previously stable_ selector rather than a general wait failure. The deterministic rule is retained unchanged as the safe default; it is not tuned to match the model, since matching a single sample would be overfitting.
- **Corrections Made:**
  1. `DEFAULT_AI_MODEL` changed to `gemini-flash-lite-latest`, with the evidence recorded in-code.
  2. Bounded retry (3 attempts, exponential backoff) added for HTTP 429/503 so a transient demand spike no longer silently degrades the entire run to the deterministic path. 404 is deliberately **not** retried, being a configuration fault.
  3. Fallback reasons split into `ai_model_retired` and `ai_overloaded`, so the audit trail distinguishes "we configured the wrong model" from "the provider was busy" instead of collapsing both into `ai_http_error`.
  4. Secret-redaction pattern extended to cover the `AQ.` API-key prefix, which the previous `Bearer|sk-|AIza` pattern would not have matched.
- **Privacy / Guardrail Notes:** The API key was supplied as an environment variable only; it is absent from the repository, from `report.json`/`report.md`, and from this log. `.env` remains gitignored and CI continues to read `secrets.AI_API_KEY`. Provider error bodies are passed through `sanitizeText` before being logged. The failure telemetry remained wrapped in the `UNTRUSTED_TELEMETRY` envelope throughout. **Action required:** the key used for this verification was exposed in a chat transcript and must be rotated.

#### Human Sign-Off

- **Decision:** `Approved with Adjustments` — the model fix was approved and merged (PR #6, `8bc454b`). Adjustment: the provider's own suggested replacement `gemini-3.8-flash` was **not** adopted, because it returned HTTP 503 on every attempt; `gemini-flash-lite-latest` was substituted after verification.
- **Date (PKT / UTC):** `2026-11-27`

---

### Entry 3 — `2026-11-28` | `fi-01-script-fault` (FI-01 controlled script fault)

- **Run Context:** Local run on branch `fi-01-script-fault`, cut from `main` @ `db887a60` ("Decrease Smoke tests"). Target test: `tests/ui/catalog/product-detail.spec.ts` (`@AE-12`).
- **Execution Mode:** `ai-assisted`
- **Provider / Model:** `gemini` / `gemini-flash-lite-latest`
- **Injected Fault:** commit `76d127898a6e35b4a1eab62450141d9113fb2a66` changed `src/pages/ProductDetailsPage.ts:103` from `expect(total).toBe(unitPrice * quantity)` to `expect(total).toBe(unitPrice * (quantity + 1))`, making the test assert an arithmetically wrong cart total while the application remained untouched.
- **Repair:** commit `6d14cb0239faf6f5f72727afe9ddd244b8cbee5f` restored the original oracle. Minimal patch (one line): https://github.com/junaidali0007/qa-ai-level3/compare/76d127898a6e35b4a1eab62450141d9113fb2a66...6d14cb0239faf6f5f72727afe9ddd244b8cbee5f

#### AI RCA Output Summary

- **Category:** `PRODUCT_DEFECT`
- **Severity:** `MEDIUM`
- **Confidence:** `0.85`
- **Summary:** `The test asserted a cart total or quantity of 2000, but the application calculated or displayed 1500, indicating a potential logic defect in the cart calculation.`
- **Recommended Action:** `Investigate the product's pricing logic or cart calculation service on the backend/frontend to ensure quantity increases correctly update the total to 2000.`

#### Critical Review, Challenges & Corrections

- **Agreement / Discrepancy: REJECTED.** The AI classified an injected test-side fault as `PRODUCT_DEFECT` at 0.85 confidence. The correct classification is `TEST_SCRIPT_DEFECT`. This is precisely the error the assignment prohibits ("do not claim a real product defect from injected behavior"), and it was caught by human review rather than by the tooling.

- **Evidence ruling out `PRODUCT_DEFECT`:** the application was never modified and behaved identically throughout. `docs/evidence/fi-01/before-pass.txt` (before injection) and `docs/evidence/fi-01/after-fix-pass.txt` (after repair) both pass against the same live site, with commit `76d1278` as the only intervening change — and that commit touches a test oracle, not application code. The site's rendered cart total was correct in every run. `docs/evidence/fi-01/error-context.md` is the exact input the collector passed to the classifier and contains no application-side anomaly.

- **Why the model could not have known:** the telemetry contract in `tools/rca/analyze.ts` sends only `testTitle`, `sanitizedErrorMessage`, `availableArtifacts` and `hasTraceOrScreenshot`. It sends no code diff and no commit SHA, both of which the RCA specification lists under the "Collect" stage. A wrong expected value in a test and a wrong computed value in the application produce byte-identical telemetry, so the discriminating evidence was never available. The misclassification is therefore traceable to a gap in evidence collection, not to model judgement alone.

- **Second finding — miscalibrated confidence:** `analyze.ts` caps confidence at 0.55 only when no screenshot or trace exists (`hasVisualOrTrace`). This run had both, so the raw 0.85 passed through uncapped. The guard keys on artifact _presence_ rather than artifact _relevance_: `test-failed-1.png` and `trace.zip` prove the interaction occurred but cannot discriminate between the competing hypotheses. The guard did not merely fail to fire — it permitted the overclaim. Per the RCA specification an unverified hypothesis must read as low-confidence or `UNKNOWN`, never as fact; 0.85 states it as fact.

- **Deterministic comparison:** the deterministic path alone would have returned `UNKNOWN` at 0.40 for this error shape, because `expect(received).toBe(expected)` matches none of the interstitial, network, timeout or strict-mode rules in `classifyDeterministically()`. For this fault the deterministic fallback was the **safer** answer — uncertain and honest rather than confident and wrong.

- **Corrections Made:** the injected oracle was reverted in `6d14cb0` and the test verified passing (`after-fix-pass.txt`). Neither the deterministic rules nor the model prompt were changed before recording this result, so the evidence reflects the system as it actually behaved. Follow-up identified and deferred: (1) cap `PRODUCT_DEFECT` confidence below 0.5 unless code-diff evidence corroborates it; (2) instruct the model that an assertion mismatch alone cannot support `PRODUCT_DEFECT`; (3) extend `collect.ts` to gather commit SHA and recent diffs per the "Collect" stage.

- **Privacy / Guardrail Notes:** No product defect is claimed against automationexercise.com. The fault was introduced deliberately by the engineer, is confined to a branch that is never merged, and the failure is test-controlled by construction. The API key was supplied via environment variable only and appears nowhere in the repository, in `report.json`/`report.md`, or in this log. Failure telemetry remained inside the `UNTRUSTED_TELEMETRY` envelope.

- **RCA accuracy on this injection: 0 / 1.** Recorded as a miss. The analyzer was not re-run to obtain a more favourable classification.

#### Human Sign-Off

- **Reviewer:** Junaid
- **Decision:** AI classification **rejected**; human classification `TEST_SCRIPT_DEFECT` adopted; repair validated and approved.
- **Date (PKT / UTC):** 2026-11-28

---

### Entry 4 — 2026-11-30 | fi-02-network-fault (FI-02 controlled network fault)

- _Run Context:_ Local run on branch fi-02-network-fault, cut from main @ 5f4a44c. New test tests/ui/catalog/fi-02-network-fault.spec.ts.
- _Injected Fault:_ commit 482b923bf19a003c91bd1866f2edbb213f38c7ea added a test that calls page.route('**/products', route => route.abort('connectionfailed')) and then navigates to /products. Playwright reported page.goto: net::ERR_CONNECTION_FAILED.
- _Scope of injection:_ page.route() intercepts only within this test's own browser context. No request to the live site was blocked outside it, no additional load was generated, and no anti-bot control was touched or bypassed. The failure is test-controlled by construction.
- _Repair:_ none required. Nothing was broken — the fault is the test. The branch is pushed for auditability and never merged.

#### AI RCA Output Summary (run 1, key present)

- _Category:_ ENVIRONMENT_OR_NETWORK _Severity:_ LOW _Confidence:_ 0.95 _Source:_ ai-assisted
- _Summary:_ "The test experienced a network connection failure (net::ERR_CONNECTION_FAILED) while navigating to the target URL during a controlled network fault injection test."
- _Recommended Action:_ "Verify that the network routing rule or interception setup for the fault injection test is correctly aborting the intended request without causing unexpected unhandled connection failures."

#### Deterministic RCA Output (run 2, key commented out, same bundle)

- _Category:_ ENVIRONMENT_OR_NETWORK _Severity:_ HIGH _Confidence:_ 0.78 _Source:_ deterministic _Fallback:_ missing_api_key
- _Summary:_ "Network or upstream availability error detected in failure logs before assertion completion."

#### Critical Review, Challenges & Corrections

- _Agreement / Discrepancy: ACCEPTED on category._ Both paths independently returned ENVIRONMENT_OR_NETWORK, which is the correct classification for a test-controlled network fault. rca:collect was run once and rca:analyze twice, so the bundle was identical and the only variable was the presence of AI_API_KEY.

- _Confound — the test title leaked intent._ The AI's summary states the failure occurred "during a controlled network fault injection test". It could only know that from testTitle, which contains "FI-02 controlled network fault". The classifier was therefore partly told the answer rather than deducing it from the error signature alone. In a real incident a failing test would not announce that it was a deliberate injection, so this is a weaker demonstration than it first appears, and weaker than FI-01's miss was strong. Recorded rather than concealed. Mitigation for future injections: use a neutral test title.

- _Severity divergence._ The AI returned LOW, the deterministic rule HIGH. The deterministic rule hardcodes HIGH for every ENVIRONMENT_OR_NETWORK finding. On this evidence the AI's LOW is the better judgement, since a self-inflicted interception is not a production availability incident — but a hardcoded severity cannot express that distinction. Recorded as a known limitation of the deterministic rule; not changed, because tuning it to match one sample would be overfitting.

- _Confidence trend across injections._ 0.85 (FI-01, wrong), 0.95 (FI-02, right). The model reports high confidence regardless of whether the evidence can discriminate between hypotheses. Here 0.95 is defensible because net::ERR_CONNECTION_FAILED is unambiguous; in FI-01 it was not. This reinforces the calibration finding in Entry 3: confidence appears to track the model's fluency rather than evidence quality.

- _No product defect claimed._ The failure was engineered by the engineer. automationexercise.com behaved correctly and was never the subject of the fault.

- _RCA accuracy on this injection: 1 / 1._ Cumulative across both injections: _1 / 2_.

#### Human Sign-Off

- _Reviewer:_ Junaid
- _Decision:_ Accepted — classification correct on both paths; severity divergence and title confound recorded as limitations.
- _Date (PKT / UTC):_ 2026-11-30

---

### Entry 5 — `2026-11-30` | `AE-24` UI/API consistency — AI-authored oracle rejected on evidence

- **Run Context:** Local run of `tests/integration/ui-api-consistency.spec.ts` (`@AE-24`), first execution after the test was drafted with AI assistance.
- **Execution Mode:** n/a — this entry reviews an AI-authored _test_, not an AI RCA classification.
- **Provider / Model:** n/a (code-generation assistance, not the RCA pipeline)
- **Target / Failure Summary:** The brand-consistency assertion failed on first run with a 26-line diff against `/api/brandsList`.

#### AI Output Under Review

The AI-drafted assertion compared the brand list returned by the API against the brand links rendered in the products sidebar:

```ts
const apiBrandNames = brands.map((b) => b.brand.trim()).sort();
const uiBrandNames = [...uiBrands].sort();
expect(uiBrandNames).toEqual(apiBrandNames);
```

It was accompanied by the claim that a failure here "means the UI and API disagree on the catalogue, not that a selector drifted".

#### Critical Review, Challenges & Corrections

- **Agreement / Discrepancy: AI OUTPUT REJECTED.** Both the assertion and the stated interpretation of its failure were wrong. The diff reported 34 entries expected against 8 received, with **no brand missing from either side**: `/api/brandsList` returns multiple rows per brand name (Polo ×6, Biba ×5, H&M ×5, Madame ×5, Babyhug ×4, Allen Solly Junior ×3, Kookie Kids ×3, Mast & Harbour ×3 — 34 rows across 8 distinct names), while the sidebar renders each name once. The sets of distinct names agreed perfectly.

- **Nature of the error:** the assertion committed a category error. It compared _API row count_ against _UI link count_, two different quantities that were never intended to match. The failure was therefore not evidence of a UI/API disagreement at all, and the accompanying prose would have led a reader to precisely the wrong conclusion.

- **Correction applied:** the oracle was restated as set equality over distinct names:

```ts
const apiBrandNames = [...new Set(brands.map((b) => b.brand.trim()))].sort();
const uiBrandNames = [...new Set(uiBrands)].sort();
```

- **Explicitly NOT done:** the assertion was not downgraded to a subset check, not wrapped in a try/catch, and not relaxed to a count comparison. Deduplication corrects _what is being compared_; it does not weaken the check. The corrected oracle still fails if the UI hides a brand the API knows, or shows one the API does not — which is the actual AE-24 requirement. Per `skills/review.md`, weakening an assertion in order to obtain a green run is grounds for rejection.

- **Guardrail observation:** this is a case where AI-generated test code carried a plausible-looking but incorrect oracle alongside confident prose about what its failure would mean. Had the test been accepted on code review alone, a future genuine UI/API divergence would have been indistinguishable from this pre-existing noise. Executable verification, not inspection, is what caught it — which is why `docs/ai-policy.md` requires AI-generated code to pass "executable test verification before acceptance".

- **External-site observation recorded:** the duplicate-row behaviour of `/api/brandsList` is undocumented by the third-party site. It is recorded in `docs/test-strategy.md` as a dated observation and is **not** claimed as a product defect.

- **Provenance note:** the row and name counts above are derived from the Playwright assertion diff produced by the failing run, not from a separate direct call to the API.

#### Human Sign-Off

- **Reviewer:** Junaid
- **Decision:** AI-authored oracle rejected; corrected oracle adopted and verified.
- **Date (PKT / UTC):** 2026-11-30

---

### Entry 6 — `2026-12-04` | FI-01 / FI-02 isolated AI re-evaluation

- **Run Context:** Two sanitized failure bundles analyzed outside the repository; no project files or live application endpoints were used as evaluation targets.
- **Execution Mode:** `ai-assisted`
- **Provider / Model:** `gemini` / `gemini-flash-lite-latest`
- **Results:** FI-01 returned `TEST_SCRIPT_DEFECT` at 0.95 confidence; FI-02 returned `ENVIRONMENT_OR_NETWORK` at 0.85 confidence. Both match their known categories.
- **Human Sign-Off:** The user confirmed both classifications as correct. New retest result: **2 / 2**; original result remains **1 / 2** and is not overwritten.
- **Limitations:** The FI-02 title was neutralized and its URL sanitized. The analyzer retained report-normalized output, not the full serialized prompt or raw provider response; this entry is not one of the five complete prompt/output transcripts. The **14 / 18** rubric threshold remains unconfirmed.
- **Evidence:** [FI-01 / FI-02 AI Classification Re-evaluation](./evidence/fi-retest-2026-12-04.md)

---

## Additional Entry Template (Copy for Next Finding)

### Entry `<N>` — `<YYYY-MM-DD>` | `<Test ID or Run / PR Reference>`

- **Run Context:** `<Local or CI run details>`
- **Execution Mode:** `<ai-assisted | deterministic-fallback | deterministic>`
- **Provider / Model:** `gemini` / `gemini-2.5-flash`
- **Target / Failure Summary:** `<Brief description>`

#### AI RCA Output Summary

- **Category:** `<category>`
- **Severity:** `<severity>`
- **Confidence:** `<confidence>`
- **Summary:** `<summary>`
- **Recommended Action:** `<recommendedAction>`

#### Complete Prompt / Output Record

- **Prompt status:** `verbatim | reconstructed (explain why)`
- **Sanitized system instruction:** `<complete text sent to the model>`
- **Sanitized telemetry payload:** `<complete JSON sent to the model>`
- **Complete model output:** `<complete raw response, with privacy redactions noted>`

#### Critical Review, Challenges & Corrections

- **Agreement / Discrepancy:** `<Notes on accuracy and limitations>`
- **Corrections Made:** `<Any manual overrides or follow-up actions>`
- **Privacy / Guardrail Notes:** `<PII redaction and policy compliance check>`

#### Human Sign-Off

- **Reviewer:** `<Name / GitHub handle>`
- **Decision:** `Approved` | `Approved with Adjustments` | `Rejected / Needs Re-run`
- **Date (PKT / UTC):** `<YYYY-MM-DD>`
