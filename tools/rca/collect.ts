import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import yauzl from "yauzl";
import type { Readable } from "node:stream";
import "dotenv/config";

export interface FailedResponseEvidence {
  method: string;
  path: string;
  status: number;
}

export interface CollectedFailure {
  id: string;
  title: string;
  errorMessage: string;
  interstitialDetected: boolean;
  queueFullDetected: boolean;
  failedResponses: FailedResponseEvidence[];
  artifacts: string[];
}

export interface RcaBundle {
  collectedAt: string;
  workspaceRoot: string;
  runSummary: RcaRunSummary;
  git: GitContext;
  failures: CollectedFailure[];
  notes: string[];
}

export interface RcaRunSummary {
  runUrl: string | null;
  source: "playwright-json" | "failure-artifacts" | "unavailable";
  total: number | null;
  passed: number | null;
  failed: number | null;
  capturedFailureArtifacts: number;
  skipped: number | null;
  flaky: number | null;
  retries: number | null;
  durationMs: number | null;
}

export interface GitContext {
  commitSha: string;
  branch: string;
  lastCommit: GitChangeSet;
  workingTree: GitChangeSet;
  untrackedFiles: string[];
}

export interface GitChangeSet {
  changedFiles: string[];
  diff: string;
  diffTruncated: boolean;
}

const MAX_DIFF_CHARS = 10_000;
const MAX_NETWORK_TRACE_BYTES = 5_000_000;
const PLAYWRIGHT_JSON_REPORT = path.join("reports", "playwright-results.json");
const DIFF_PATHS = ["*.ts", "*.tsx", "*.json", "*.md", "*.yml", "*.yaml"];

const SENSITIVE_PATTERNS: Array<{ pattern: RegExp; replacement: string }> = [
  {
    pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    replacement: "[REDACTED_EMAIL]",
  },
  { pattern: /\b(?:\d[ -]*?){13,16}\b/g, replacement: "[REDACTED_CARD]" },
  {
    pattern:
      /(api[_-]?key|token|secret|password)\s*[:=]\s*['"]?[^\s'"]+['"]?/gi,
    replacement: "$1=[REDACTED]",
  },
];

export function redactText(input: string): string {
  let output = input;
  for (const { pattern, replacement } of SENSITIVE_PATTERNS) {
    output = output.replace(pattern, replacement);
  }
  return output;
}

function runGit(cwd: string, args: string[]): string {
  try {
    return execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

function collectGitContext(cwd: string): GitContext {
  const commitSha =
    process.env.GITHUB_SHA?.trim() ||
    runGit(cwd, ["rev-parse", "HEAD"]) ||
    "UNKNOWN";
  const branch =
    process.env.GITHUB_HEAD_REF?.trim() ||
    process.env.GITHUB_REF_NAME?.trim() ||
    runGit(cwd, ["symbolic-ref", "--short", "HEAD"]) ||
    "UNKNOWN";
  const lastCommitFiles = runGit(cwd, [
    "diff-tree",
    "--no-commit-id",
    "--name-status",
    "-r",
    "HEAD",
  ]);
  const lastCommitDiff = runGit(cwd, [
    "diff",
    "HEAD^",
    "HEAD",
    "--",
    ...DIFF_PATHS,
  ]);
  const workingTreeFiles = runGit(cwd, [
    "diff",
    "--name-status",
    "HEAD",
    "--",
    ...DIFF_PATHS,
  ]);
  const workingTreeDiff = runGit(cwd, ["diff", "HEAD", "--", ...DIFF_PATHS]);
  const untrackedFiles = runGit(cwd, [
    "ls-files",
    "--others",
    "--exclude-standard",
  ])
    .split("\n")
    .map((file) => redactText(file.trim()))
    .filter(Boolean)
    .slice(0, 100);

  const toChangeSet = (files: string, diff: string): GitChangeSet => {
    const redactedDiff = redactText(diff);
    return {
      changedFiles: files
        .split("\n")
        .map((file) => redactText(file.trim()))
        .filter(Boolean)
        .slice(0, 100),
      diff: redactedDiff.slice(0, MAX_DIFF_CHARS),
      diffTruncated: redactedDiff.length > MAX_DIFF_CHARS,
    };
  };

  return {
    commitSha,
    branch,
    lastCommit: toChangeSet(lastCommitFiles, lastCommitDiff),
    workingTree: toChangeSet(workingTreeFiles, workingTreeDiff),
    untrackedFiles,
  };
}

function walkFiles(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, acc);
    } else {
      acc.push(fullPath);
    }
  }
  return acc;
}

function getRunUrl(): string | null {
  const repository = process.env.GITHUB_REPOSITORY?.trim();
  const runId = process.env.GITHUB_RUN_ID?.trim();
  if (!repository || !runId) return null;

  const serverUrl = (process.env.GITHUB_SERVER_URL || "https://github.com")
    .trim()
    .replace(/\/+$/, "");
  return `${serverUrl}/${repository}/actions/runs/${runId}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function countRetries(suites: unknown): number | null {
  if (!Array.isArray(suites)) return null;
  let retries = 0;
  let foundTestResults = false;

  const visit = (items: unknown[]): void => {
    for (const item of items) {
      if (!isRecord(item)) continue;
      if (Array.isArray(item.specs)) {
        for (const spec of item.specs) {
          if (!isRecord(spec) || !Array.isArray(spec.tests)) continue;
          for (const test of spec.tests) {
            if (!isRecord(test) || !Array.isArray(test.results)) continue;
            foundTestResults = true;
            const retryIndexes = test.results
              .filter(isRecord)
              .map((result) =>
                typeof result.retry === "number" ? result.retry : null,
              )
              .filter((retry): retry is number => retry !== null);
            retries +=
              retryIndexes.length > 0
                ? Math.max(0, ...retryIndexes)
                : Math.max(0, test.results.length - 1);
          }
        }
      }
      if (Array.isArray(item.suites)) visit(item.suites);
    }
  };

  visit(suites);
  return foundTestResults ? retries : null;
}

export function parsePlaywrightJsonReport(
  report: unknown,
  runUrl: string | null,
  capturedFailureArtifacts = 0,
): RcaRunSummary | null {
  if (!isRecord(report) || !isRecord(report.stats)) return null;
  const stats = report.stats;
  const expected = stats.expected;
  const unexpected = stats.unexpected;
  const skipped = stats.skipped;
  const flaky = stats.flaky;
  if (
    typeof expected !== "number" ||
    typeof unexpected !== "number" ||
    typeof skipped !== "number" ||
    typeof flaky !== "number"
  ) {
    return null;
  }

  const durationMs = typeof stats.duration === "number" ? stats.duration : null;
  return {
    runUrl,
    source: "playwright-json",
    total: expected + unexpected + skipped + flaky,
    passed: expected,
    failed: unexpected,
    capturedFailureArtifacts,
    skipped,
    flaky,
    retries: countRetries(report.suites),
    durationMs,
  };
}

function collectRunSummary(
  cwd: string,
  failureCount: number,
  notes: string[],
): RcaRunSummary {
  const runUrl = getRunUrl();
  const reportPath = path.join(cwd, PLAYWRIGHT_JSON_REPORT);
  if (fs.existsSync(reportPath)) {
    try {
      const report = JSON.parse(fs.readFileSync(reportPath, "utf8")) as unknown;
      const summary = parsePlaywrightJsonReport(report, runUrl, failureCount);
      if (summary) return summary;
      notes.push(
        "Playwright JSON report exists but its stats were incomplete; run counts, retries, and duration are unavailable.",
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      notes.push(
        `Could not read Playwright JSON report: ${redactText(message)}`,
      );
    }
  } else {
    notes.push(
      "Playwright JSON report is missing; only the number of captured failure artifacts is available, not total tests, passes, retries, or duration.",
    );
  }

  return {
    runUrl,
    source: failureCount > 0 ? "failure-artifacts" : "unavailable",
    total: null,
    passed: null,
    failed: null,
    capturedFailureArtifacts: failureCount,
    skipped: null,
    flaky: null,
    retries: null,
    durationMs: null,
  };
}

async function readNetworkTrace(
  zipPath: string,
  targetHost: string,
): Promise<FailedResponseEvidence[]> {
  const zipFile = await yauzl.openPromise(zipPath, { lazyEntries: true });
  const failures: FailedResponseEvidence[] = [];

  try {
    for await (const entry of zipFile.eachEntry()) {
      if (!entry.fileName.endsWith(".network")) continue;
      if (entry.uncompressedSize > MAX_NETWORK_TRACE_BYTES) {
        throw new Error(
          `Network trace entry exceeds ${MAX_NETWORK_TRACE_BYTES} bytes.`,
        );
      }

      const stream = await zipFile.openReadStreamPromise(entry);
      const chunks: Buffer[] = [];
      let totalBytes = 0;
      for await (const chunk of stream as Readable) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        totalBytes += buffer.length;
        if (totalBytes > MAX_NETWORK_TRACE_BYTES) {
          stream.destroy();
          throw new Error(
            `Network trace entry exceeds ${MAX_NETWORK_TRACE_BYTES} bytes.`,
          );
        }
        chunks.push(buffer);
      }

      for (const line of Buffer.concat(chunks).toString("utf8").split("\n")) {
        try {
          const record = JSON.parse(line) as {
            type?: string;
            snapshot?: {
              request?: { method?: string; url?: string };
              response?: { status?: number };
            };
          };
          const request = record.snapshot?.request;
          const response = record.snapshot?.response;
          if (
            record.type !== "resource-snapshot" ||
            typeof request?.url !== "string" ||
            typeof response?.status !== "number" ||
            response.status < 500
          ) {
            continue;
          }

          const url = new URL(request.url);
          if (url.hostname !== targetHost) continue;
          if (
            /^\/(?:static|get_product_picture|pagead|cdn-cgi)\//i.test(
              url.pathname,
            )
          ) {
            continue;
          }

          failures.push({
            method: request.method || "UNKNOWN",
            path: url.pathname,
            status: response.status,
          });
        } catch {
          // Non-JSON trace records are ignored; only resource snapshots carry response status.
        }
      }
    }
  } finally {
    zipFile.close();
  }

  return failures;
}

async function collectBundle(cwd: string = process.cwd()): Promise<RcaBundle> {
  const testResultsDir = path.join(cwd, "test-results");
  const outDir = path.join(cwd, "artifacts", "rca");
  fs.mkdirSync(outDir, { recursive: true });

  const allFiles = walkFiles(testResultsDir);
  const failures: CollectedFailure[] = [];
  const notes: string[] = [];

  const errorContextFiles = allFiles.filter(
    (f) => path.basename(f) === "error-context.md",
  );
  const mediaFiles = allFiles
    .filter((f) => /\.(png|jpg|jpeg|zip|webm|md|txt|json)$/i.test(f))
    .map((f) => path.relative(cwd, f).replaceAll("\\", "/"));
  const targetHost = new URL(
    process.env.BASE_URL || "https://automationexercise.com",
  ).hostname;

  for (let i = 0; i < errorContextFiles.length; i++) {
    const filePath = errorContextFiles[i];
    const rawContent = redactText(fs.readFileSync(filePath, "utf8"));
    const dirRel = path
      .relative(cwd, path.dirname(filePath))
      .replaceAll("\\", "/");
    const relatedArtifacts = mediaFiles.filter((m) => m.startsWith(dirRel));

    const interstitialDetected =
      /EXTERNAL_INTERSTITIAL_BLOCK/i.test(rawContent) ||
      /one moment, please/i.test(rawContent);
    const queueFullDetected =
      /EXTERNAL_QUEUE_FULL|this website is under heavy load\s*\(queue full\)/i.test(
        rawContent,
      );
    const tracePaths = relatedArtifacts
      .filter((artifact) => artifact.endsWith(".zip"))
      .map((artifact) => path.join(cwd, artifact));
    const failedResponses: FailedResponseEvidence[] = [];
    for (const tracePath of tracePaths) {
      try {
        failedResponses.push(
          ...(await readNetworkTrace(tracePath, targetHost)),
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        notes.push(
          `Could not collect network evidence from ${path.relative(cwd, tracePath)}: ${redactText(message)}`,
        );
      }
    }

    failures.push({
      id: `FAIL-${i + 1}`,
      title: path.basename(path.dirname(filePath)),
      errorMessage: rawContent.slice(0, 1500),
      interstitialDetected,
      queueFullDetected,
      failedResponses,
      artifacts: relatedArtifacts,
    });
  }

  if (failures.length === 0) {
    notes.push(
      "No failure error-context artifacts found in test-results/. Bundle is empty or clean.",
    );
  }

  const bundle: RcaBundle = {
    collectedAt: new Date().toISOString(),
    workspaceRoot: path.basename(cwd),
    runSummary: collectRunSummary(cwd, failures.length, notes),
    git: collectGitContext(cwd),
    failures,
    notes,
  };

  const bundlePath = path.join(outDir, "bundle.json");
  fs.writeFileSync(bundlePath, JSON.stringify(bundle, null, 2), "utf8");
  console.log(
    `RCA bundle written to ${path.relative(cwd, bundlePath)} (${failures.length} failure(s)).`,
  );
  return bundle;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  collectBundle().catch((error: unknown) => {
    console.error("Fatal error collecting RCA bundle:", error);
    process.exitCode = 1;
  });
}
