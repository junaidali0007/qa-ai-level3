# Quality Scorecard

**Assessment date:** 2026-12-04  
**Assessment basis:** AI Level-3 Quality Engineering Playwright + Agentic RCA Project handout, §§2, 12, 14–16  
**Assessor status:** Provisional evidence-based self-assessment, not an official evaluator decision  
**Repository scope:** `main` at `2ff05a652170895b3a32c4c5009190e9735b1849`. Local working-tree changes are not part of that commit and are called out separately below.

The handout assigns 100 points across eight dimensions. It asks for a point award and a short evidence link per dimension; its bands are 0–39% absent/incorrect, 40–59% partial, 60–79% functional with gaps, 80–89% robust, and 90–100% demonstrably excellent. The handout does not define a finer point-by-point formula, so the awards below are provisional reviewer judgments against its high-performance descriptions.

## Dimension scores

| Dimension | Max | Provisional award | Band | Evidence and rationale |
|---|---:|---:|---|---|
| Risk-based test design / traceability | 12 | **10** | Robust | The matrix maps 24 AE scenarios, risk priorities, layers, sources, outcomes, and evidence. The test strategy records assumptions and negative/boundary cases. The matrix still says all scenarios “Pass” despite two retry-resolved flaky tests in CI #64. [Traceability matrix](./traceability-matrix.md) · [Test strategy](./test-strategy.md) |
| Playwright architecture / code quality | 15 | **12** | Robust | TypeScript, page objects, fixtures, typed API clients, test tags, lint/typecheck/format gates, and failure artifacts are present. CI #64 passed these static checks. Two UI tests were flaky in that run, and the newer checkout changes have not yet been exercised by CI. [Architecture](./architecture.md) · [Playwright config](../playwright.config.ts) · [CI workflow](../.github/workflows/playwright.yml) |
| UI & API coverage / data integrity | 14 | **12** | Robust | The matrix contains 21 UI-layer scenarios and 14 API references, exceeding the handout’s 18 UI / 8 API targets. Checkout now checks two products, line totals, and combined total in the local working tree. The local report passed 41/41 with those working-tree changes; CI #64 ran the committed SHA, not those uncommitted changes. [Traceability matrix](./traceability-matrix.md) · [Checkout tests](../tests/ui/checkout/authenticated-checkout.spec.ts) · [Cart page](../src/pages/CartPage.ts) |
| AI task decomposition and agent design | 15 | **11** | Functional with gaps | The architecture and orchestrator define roles, handoffs, tool boundaries, human checkpoints, and stop conditions; the four skills cover design, authoring, RCA, and review. The handout’s 11/15 minimum is met provisionally, but cost/latency and concrete per-run budget measurements are not recorded. [Architecture](./architecture.md) · [Orchestrator](../agents/orchestrator.md) · [Skills](../skills/) |
| AI RCA and failure classification | 18 | **12** | Functional with gaps | Structured RCA includes ranked hypotheses, evidence, validation plans, and human-approval fields. The original known-injection result remains 1/2; the separate, human-confirmed retest was 2/2. Current-run validation remains incomplete, FAIL-14’s historical 503 attribution is unsupported by its own evidence, and full prompts/raw provider responses were not retained. The provisional award is below the required 14/18. [RCA review log](./rca-ai-review-log.md) · [FI retest](./evidence/fi-retest-2026-12-04.md) · [Review examples](./evidence/ai-review-examples.md) |
| CI/CD and report automation | 10 | **8** | Robust | The workflow defines PR, manual, and scheduled triggers; runs typecheck, lint, formatting, and Playwright; and uploads Playwright/RCA artifacts with `if: always()`. Run #64 was a scheduled success and uploaded both artifacts. Its recorded start time was 23:38Z rather than the configured 00:00Z; confirm exact schedule timing if strict wall-clock evidence is required. [Workflow](../.github/workflows/playwright.yml) · [Run #64](https://github.com/junaidali0007/qa-ai-level3/actions/runs/47229161210) · [PR run #46](https://github.com/junaidali0007/qa-ai-level3/actions/runs/46379189986) |
| Reliability, security and governance | 10 | **4** | Partial | The three consecutive first-attempt green runs are documented on older commit `5f4a44c`; latest-main CI #64 had two flaky tests. The policy requires human review and safe handling, but the RCA log records an API key exposure and requires rotation; no rotation confirmation is in the reviewed evidence. Until that is verified, do not claim the handout’s no-critical-violation gate. [Stability evidence](./evidence/stability/three-run-stability.md) · [AI policy](./ai-policy.md) · [RCA review log](./rca-ai-review-log.md) |
| Communication, metrics and live defense | 6 | **3** | Partial | The project documents architecture, limitations, and human challenges to AI output. The required five examples are reconstructed rather than retained raw exchanges; time-to-triage and maintenance effort are not measured, and the 10-minute presentation / 20-minute live defense have not been evidenced. [Review examples](./evidence/ai-review-examples.md) · [RCA review log](./rca-ai-review-log.md) |
| **Total** | **100** | **72** | **Level 3 – DEVELOPING band** | The 70–84 band is “Developing”; readiness gates below override the numeric band. |

## Operational quality metrics

| Metric | Latest evidence | Reading |
|---|---|---|
| CI execution pass rate | Run #64: 39/41 tests passed without retry; 2/41 were flaky and passed on retry; no final failures | 95.1% first-attempt pass rate; 100% eventual pass rate. Do not describe this as first-attempt clean. |
| Flaky / retry rate | Run #64: 2 flaky tests out of 41; AE-01 and AE-06 each passed on retry | 4.9% of tests were flaky. Reconcile these with the traceability matrix’s `Pass` labels. |
| CI duration | Run #64 workflow: approximately 2m34s; Playwright step: approximately 91s | Single-run observation, not a trend. |
| Local execution | Local report generated 2026-12-04: 41/41 passed, 0 failed, 0 flaky, 0 retries; duration 186,476 ms | Separate from CI #64. The local report includes working-tree changes; CI #64 does not. The report is gitignored/local-only. [Local RCA report](../artifacts/rca/report.md) |
| RCA accuracy on known injections | Original runs: 1/2 (50%). Separate user-reviewed retest: 2/2 (100%), n=2 | Keep the measurements separate; the retest does not overwrite the historical baseline or establish broad accuracy. [FI retest](./evidence/fi-retest-2026-12-04.md) |
| Time-to-triage | Not recorded | No baseline or measured value available. |
| Maintenance effort | Not recorded | No baseline or measured value available. |

## Mandatory gates and readiness

| Handout gate | Evidence-based status | Notes / action |
|---|---|---|
| Reproducible working repository and CI | **Met with caveat** | Local and CI executions exist. CI #64 had two retry-resolved flaky tests; the local checkout changes are not in the CI commit. |
| At least 18 passing UI cases and 8 API assertions | **Met on available evidence** | The matrix maps 21 UI-layer scenarios and 14 API references. Run #64 ultimately passed the suite after retries. |
| At least 6 negative/edge cases; traceability and risk prioritization | **Met** | Six executable examples include invalid login, duplicate signup, missing search parameter, unmatched search, and unsupported POST/PUT methods. P0/P1/P2 priorities are documented. [Login tests](../tests/ui/auth/login.spec.ts) · [Catalog API tests](../tests/api/catalog.spec.ts) · [Catalog UI tests](../tests/ui/catalog/product-search.spec.ts) |
| Scheduled and PR CI with failure-safe RCA artifacts | **Met with caveat** | Cron, PR, and manual triggers are configured; scheduled run #64 and PR run #46 exist. Artifacts were uploaded for #64. Confirm exact wall-clock schedule timing. |
| Two controlled fault-injection RCAs with evidence and human review | **Met** | FI-01 and FI-02 have dedicated evidence and human review; the separate retest was confirmed by the user. |
| Human-reviewed patch validation | **Met** | FI-01 repair evidence includes a passing post-fix run and a recorded human decision. |
| Three consecutive smoke runs without unexplained failures, or triage every failure | **Partial for current main** | Three clean runs are documented on older commit `5f4a44c`; latest-main run #64 has two flaky tests whose root causes still need triage. |
| Prompt/skill and security controls demonstrated | **Partial** | Policies and skills exist, but the five examples are reconstructed and full prompt/raw-response retention remains open. |
| RCA score at least 14/18 | **Not met by this provisional scoring** | Current provisional score is 12/18. The two-case retest is positive evidence but does not erase the original miss or unvalidated findings. |
| Agent design at least 11/15 | **Met provisionally** | Current provisional score is exactly 11/15; the official evaluator may adjust it. |
| No critical security/governance violation | **Not confirmed** | The audit log records an exposed API key and says it must be rotated. Rotation is not evidenced here. Verify revocation/rotation before claiming readiness. |
| Final presentation and live defense | **Not evidenced** | Schedule and complete these assessment activities separately. |

**Current readiness decision:** **Not Level 3 – READY.** The provisional total falls in the **DEVELOPING** band (72/100), and the mandatory RCA threshold is missed (12/18 versus 14/18). The security gate also remains unresolved: if the exposed key has not been rotated, the handout’s automatic `NOT READY` condition applies. Reassess after the latest-main flaky tests are triaged, the key rotation is verified, and any revised RCA score is supported by reviewed evidence.

## Evidence and scoring notes

- CI run #64 is on `main` at `2ff05a652170895b3a32c4c5009190e9735b1849`. Its Playwright summary was 3 smoke tests passed, then 36 passed and 2 flaky in the remaining 38; the flaky tests passed on retry.
- The local 41/41 report is not a replacement for run #64. It was generated with local working-tree changes, including the multi-product checkout updates, which were not present in the CI commit.
- The audit log contains older local-run counts. Use each report’s timestamp and commit/run reference; do not combine counts from different runs.
- The scores are provisional judgments for planning and self-review, not an externally validated grade. Update them only when new evidence or the evaluator’s decision changes the assessment.
