# RCA Report

- **Generated At:** 2026-11-30T07:13:17.776Z
- **Mode:** deterministic-fallback
- **Provider / Model:** gemini / gemini-flash-lite-latest
- **AI Key Configured:** No (using deterministic fallback)

## Findings

### FAIL-1: ui-catalog-fi-02-network-f-9ff80-document-request-is-blocked-chromium
- **Category:** `ENVIRONMENT_OR_NETWORK`
- **Severity:** HIGH
- **Confidence:** 0.78
- **Classification Source:** deterministic (fallback: `missing_api_key`)
- **Summary:** Network or upstream availability error detected in failure logs before assertion completion.
- **Evidence:** test-results/ui-catalog-fi-02-network-f-9ff80-document-request-is-blocked-chromium/error-context.md, test-results/ui-catalog-fi-02-network-f-9ff80-document-request-is-blocked-chromium/test-failed-1.png, test-results/ui-catalog-fi-02-network-f-9ff80-document-request-is-blocked-chromium/trace.zip, test-results/ui-catalog-fi-02-network-f-9ff80-document-request-is-blocked-chromium/video.webm
- **Recommended Action:** Verify BASE_URL reachability, runner DNS/network health, and upstream service uptime before re-running.
