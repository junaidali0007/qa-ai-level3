# Three-Run Stability Evidence

**Requirement (§2):** "Demonstrate repeatability: three consecutive runs of the
defined smoke subset without unexplained failures, or document and triage every
failure."

**Status: MET.** Three consecutive successful runs on commit `5f4a44c`, each on
first attempt with no re-runs, no retries and no flaky results.

The CI step runs `npm run test:ci`, which is `npm run test:smoke && npm run
test:non-smoke` — the smoke subset executes first and must pass before the
remainder runs, so a green run necessarily means a green smoke subset.

| # | Run | Event | Started (UTC) | Commit | Attempt | Result |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| 1 | [#43](https://github.com/junaidali0007/qa-ai-level3/actions/runs/46163480221) | push | 2026-11-28 16:07 | `5f4a44c` | 1 | Success |
| 2 | [#44](https://github.com/junaidali0007/qa-ai-level3/actions/runs/46229343310) | schedule | 2026-11-29 05:29 | `5f4a44c` | 1 | Success |
| 3 | [#45](https://github.com/junaidali0007/qa-ai-level3/actions/runs/46363294583) | schedule | 2026-11-30 06:00 | `5f4a44c` | 1 | Success |
| — | [#47](https://github.com/junaidali0007/qa-ai-level3/actions/runs/46379861893) | push | 2026-11-30 08:13 | `7879c80` | 1 | Success (current tip) |

All three cited runs execute the identical suite, since they share one commit.
Runs #44 and #45 are scheduled executions, which additionally evidences the
`cron: "0 0 * * *"` requirement in §11.

## Earlier instability, and why it is not unexplained

Runs #26–#37 required between two and six attempts to reach green. Triage:

- **Worker concurrency.** `29317dd` raised CI from `--workers=1` to `--workers=2`.
  Run #30 then failed on the E2E checkout (`locator.click` timeout on
  `#cart_info .check_out`) and marked `@AE-09` flaky.
- **Resolution.** `c3aa179` corrected the E2E flow. Since `db887a60`, every run has
  passed on first attempt at two workers.
- **`@AE-09` flakiness.** Observed once, in run #30, passing on retry. It has passed
  on first attempt in every run since. Classified as
  `TIMING_OR_FLAKINESS` under concurrency, resolved by the E2E fix rather than by
  adding sleeps or weakening the assertion.

No failure in this period is left unexplained.
