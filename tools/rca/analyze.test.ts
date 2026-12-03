import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { parsePlaywrightJsonReport } from "./collect.js";

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

test("deterministic RCA reports rank alternatives in JSON and Markdown", () => {
  const workingDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), "qa-ai-rca-test-"),
  );

  try {
    const rcaDirectory = path.join(workingDirectory, "artifacts", "rca");
    fs.mkdirSync(rcaDirectory, { recursive: true });
    fs.writeFileSync(
      path.join(rcaDirectory, "bundle.json"),
      JSON.stringify({
        collectedAt: "2026-12-03T00:00:00.000Z",
        workspaceRoot: workingDirectory,
        git: {
          commitSha: "6d14cb0239faf6f5f72727afe9ddd244b8cbee5f",
          branch: "fix/rca-git-context",
          lastCommit: {
            changedFiles: ["M src/pages/ProductDetailsPage.ts"],
            diff: "- expect(total).toBe(unitPrice * (quantity + 1));\n+ expect(total).toBe(unitPrice * quantity);",
            diffTruncated: false,
          },
          workingTree: {
            changedFiles: ["M tools/rca/collect.ts"],
            diff: "+collect working-tree changes separately",
            diffTruncated: false,
          },
          untrackedFiles: ["tools/rca/new-test.ts"],
        },
        failures: [
          {
            id: "FI-02",
            title: "products page request fails",
            errorMessage: "page.goto: net::ERR_CONNECTION_FAILED at /products",
            interstitialDetected: false,
            queueFullDetected: false,
            failedResponses: [],
            artifacts: ["error-context.md"],
          },
          {
            id: "FI-03",
            title: "cart item was not added",
            errorMessage: "Expected: > 0; Received: 0",
            interstitialDetected: false,
            queueFullDetected: false,
            failedResponses: [
              { method: "GET", path: "/add_to_cart/1", status: 503 },
            ],
            artifacts: ["trace.zip"],
          },
          {
            id: "FI-04",
            title: "queue-full page returned",
            errorMessage: "This website is under heavy load (queue full)",
            interstitialDetected: false,
            queueFullDetected: true,
            failedResponses: [],
            artifacts: ["error-context.md"],
          },
        ],
        notes: [],
      }),
    );

    const result = spawnSync(
      process.execPath,
      [
        path.join(repositoryRoot, "node_modules", "tsx", "dist", "cli.mjs"),
        path.join(repositoryRoot, "tools", "rca", "analyze.ts"),
      ],
      {
        cwd: workingDirectory,
        encoding: "utf8",
        env: {
          ...process.env,
          AI_API_KEY: "",
          AI_PROVIDER: "gemini",
        },
      },
    );

    assert.equal(result.status, 0, result.stderr);
    const report = JSON.parse(
      fs.readFileSync(path.join(rcaDirectory, "report.json"), "utf8"),
    );
    const finding = report.findings[0];
    const serverFailure = report.findings[1];
    const queueFailure = report.findings[2];

    assert.deepEqual(report.runSummary, {
      runUrl: null,
      source: "failure-artifacts",
      total: null,
      passed: null,
      failed: null,
      capturedFailureArtifacts: 3,
      skipped: null,
      flaky: null,
      retries: null,
      durationMs: null,
    });
    assert.equal(finding.category, "ENVIRONMENT_OR_NETWORK");
    assert.equal(serverFailure.category, "THIRD_PARTY_DEPENDENCY");
    assert.match(serverFailure.summary, /HTTP 503.*\/add_to_cart\/1/);
    assert.equal(serverFailure.fallbackReason, "external_dependency_evidence");
    assert.equal(serverFailure.status, "PENDING_VALIDATION");
    assert.equal(serverFailure.validation.status, "NOT_RUN");
    assert.equal(serverFailure.validation.result, null);
    assert.equal(serverFailure.requiresHumanApproval, true);
    assert.equal(serverFailure.humanApproval.status, "PENDING");
    assert.equal(queueFailure.category, "THIRD_PARTY_DEPENDENCY");
    assert.equal(queueFailure.fallbackReason, "external_dependency_evidence");
    assert.match(
      queueFailure.evidence.join(" "),
      /target site returned its queue-full page/,
    );
    assert.deepEqual(
      finding.rankedHypotheses.map(
        (hypothesis: { rank: number }) => hypothesis.rank,
      ),
      [1, 2, 3],
    );
    assert.equal(finding.rankedHypotheses[0].category, finding.category);
    assert.deepEqual(finding.rankedHypotheses[0].contradictingEvidence, []);
    assert.equal(
      new Set(
        finding.rankedHypotheses.map(
          (hypothesis: { category: string }) => hypothesis.category,
        ),
      ).size,
      3,
    );

    const markdown = fs.readFileSync(
      path.join(rcaDirectory, "report.md"),
      "utf8",
    );
    assert.match(markdown, /\*\*Ranked Hypotheses:\*\*/);
    assert.match(markdown, /Supporting evidence:.*net::ERR_CONNECTION_FAILED/);
    assert.match(
      markdown,
      /Contradicting evidence: None in supplied telemetry\./,
    );
    assert.doesNotMatch(markdown, /failure bundle contains no code diff/i);
    assert.match(
      markdown,
      /\*\*Commit:\*\* 6d14cb0239faf6f5f72727afe9ddd244b8cbee5f/,
    );
    assert.match(markdown, /\*\*Last Commit Changed Files:\*\*/);
    assert.match(markdown, /\*\*Working-Tree Changed Files:\*\*/);
    assert.match(markdown, /\*\*Status:\*\* PENDING_VALIDATION/);
    assert.match(markdown, /\*\*Validation:\*\* NOT_RUN;/);
    assert.match(markdown, /\*\*Human Approval Required:\*\* Yes \(PENDING\)/);
    assert.match(markdown, /## Test Run Summary/);
    assert.match(
      markdown,
      /total=Unavailable; passed=Unavailable; failed=Unavailable/,
    );
    assert.match(markdown, /\*\*Captured Failure Artifacts:\*\* 3/);
  } finally {
    fs.rmSync(workingDirectory, { recursive: true, force: true });
  }
});

test("Playwright JSON summary includes counts, retries, duration, and URL", () => {
  const summary = parsePlaywrightJsonReport(
    {
      stats: {
        expected: 4,
        unexpected: 2,
        skipped: 1,
        flaky: 1,
        duration: 12_345,
      },
      suites: [
        {
          specs: [
            {
              tests: [
                { results: [{ retry: 0 }, { retry: 1 }] },
                { results: [{ retry: 0 }] },
              ],
            },
          ],
        },
      ],
    },
    "https://github.com/owner/repo/actions/runs/42",
  );

  assert.deepEqual(summary, {
    runUrl: "https://github.com/owner/repo/actions/runs/42",
    source: "playwright-json",
    total: 8,
    passed: 4,
    failed: 2,
    capturedFailureArtifacts: 0,
    skipped: 1,
    flaky: 1,
    retries: 1,
    durationMs: 12_345,
  });
  assert.equal(parsePlaywrightJsonReport({}, null), null);
});
