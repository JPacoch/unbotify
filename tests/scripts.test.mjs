import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();
const SCAN_PROSE = path.join(ROOT, "skills/unbotify-writing/scripts/scan-prose.mjs");
const AUDIT_REPO = path.join(ROOT, "skills/unbotify-codebase/scripts/audit-repo.mjs");
const VALIDATE_SKILLS = path.join(ROOT, "scripts/validate-skills.mjs");

function runNode(script, args = [], input = undefined) {
  return execFileSync(process.execPath, [script, ...args], {
    cwd: ROOT,
    encoding: "utf8",
    input
  });
}

test("scan-prose flags obvious AI slop clusters, formatting tells, and chatbot wrappers", () => {
  const sample = [
    "Certainly! Here is a breakdown:",
    "",
    "## Leveraging Seamless Innovation Across Modern Platforms",
    "",
    "- **Speed:** Fast execution across every workload.",
    "- 🚀 Launches quickly.",
    "",
    "Furthermore, it is not just a parser, it is a pivotal paradigm shift in the vibrant landscape, ensuring seamless synergy.",
    "It delves into intricate details—across teams—without friction—every day.",
    "",
    "Let me know if you would like more details!"
  ].join("\n");

  const report = JSON.parse(runNode(SCAN_PROSE, ["--json"], sample));
  assert.ok(report.signals.chatbotArtifacts.length >= 2);
  assert.ok(report.signals.clusterVocabularyHits >= 5);
  assert.equal(report.signals.negativeParallelisms.length, 1);
  assert.equal(report.signals.ingTails.length, 1);
  assert.equal(report.signals.roboticTransitions.length, 1);
  assert.equal(report.signals.inlineHeaderBullets.length, 1);
  assert.equal(report.signals.titleCaseHeadings.length, 1);
  assert.equal(report.signals.emojiPrefixes.length, 1);
  assert.equal(report.summary.emDashCount, 3);
  assert.equal(report.signals.hasEmDashes, true);
});

test("scan-prose flags even a single em dash and repetitive comma-conjunction chaining", () => {
  const sample = [
    "The service reads the config, and it opens a socket, and it starts accepting jobs.",
    "It retries transient errors, but it drops malformed payloads, which keeps memory flat.",
    "This runs cleanly—without manual tuning—on every deploy."
  ].join(" ");

  const report = JSON.parse(runNode(SCAN_PROSE, ["--json"], sample));
  assert.equal(report.signals.hasEmDashes, true);
  assert.equal(report.signals.excessiveCommaConjunctions, true);
  assert.ok(report.summary.commaConjunctionCount >= 4);

  const singleEmDash = JSON.parse(
    runNode(SCAN_PROSE, ["--json"], "The CLI reads local files—fast—and exits cleanly.")
  );
  assert.equal(singleEmDash.signals.hasEmDashes, true);
  assert.equal(singleEmDash.signals.excessiveCommaConjunctions, false);
});

test("scan-prose ignores fenced code blocks and stays quiet on plain technical prose", () => {
  const sample = [
    "# Query cache",
    "",
    "The cache keeps hot rows in memory for 30 seconds. Cold reads fall back to Postgres.",
    "When a row expires, the next request refreshes it asynchronously while serving the stale entry.",
    "",
    "```ts",
    "// Furthermore, it is not just a test, it is a vibrant paradigm shift—ensuring seamless synergy.",
    "const delve = true;",
    "```"
  ].join("\n");

  const report = JSON.parse(runNode(SCAN_PROSE, ["--json"], sample));
  assert.equal(report.signals.chatbotArtifacts.length, 0);
  assert.equal(report.signals.clusterVocabularyHits, 0);
  assert.equal(report.signals.negativeParallelisms.length, 0);
  assert.equal(report.signals.ingTails.length, 0);
  assert.equal(report.signals.roboticTransitions.length, 0);
  assert.equal(report.signals.inlineHeaderBullets.length, 0);
  assert.equal(report.signals.titleCaseHeadings.length, 0);
  assert.equal(report.signals.emojiPrefixes.length, 0);
  assert.equal(report.summary.emDashCount, 0);
  assert.equal(report.signals.hasEmDashes, false);
  assert.equal(report.signals.excessiveCommaConjunctions, false);
});

test("scan-prose flags low sentence-length variation on uniform prose", () => {
  const uniform = Array.from(
    { length: 10 },
    (_, i) => `Module ${i} reads config files from disk and validates schema keys before startup.`
  ).join(" ");

  const report = JSON.parse(runNode(SCAN_PROSE, ["--json"], uniform));
  assert.equal(report.summary.sentences, 10);
  assert.equal(report.signals.lowSentenceVariation, true);
});

test("audit-repo detects manifests, bloated agent instructions, duplicates, and code hotspots", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "unbotify-audit-"));
  try {
    fs.writeFileSync(
      path.join(tmp, "package.json"),
      JSON.stringify({ name: "fixture", scripts: { test: "node --test", lint: "eslint ." } })
    );
    fs.writeFileSync(path.join(tmp, "AGENTS.md"), "line\n".repeat(220));
    fs.writeFileSync(path.join(tmp, "IMPLEMENTATION_NOTES.md"), "# Notes\nLeftover doc.\n");

    const srcDir = path.join(tmp, "src");
    fs.mkdirSync(srcDir);
    const code = [
      "// ===================== HELPERS =====================",
      "export function load(fn) {",
      "  // TODO: add real handling later",
      "  try { return fn(); } catch (err) { }",
      "}"
    ].join("\n");
    fs.writeFileSync(path.join(srcDir, "a.js"), code);
    fs.writeFileSync(path.join(srcDir, "b.js"), code);

    const report = JSON.parse(runNode(AUDIT_REPO, ["--json", tmp]));
    assert.deepEqual(report.manifests, ["package.json"]);
    assert.equal(report.verificationCommands.length, 2);

    const agentsEntry = report.agentFiles.find((f) => f.path === "AGENTS.md");
    assert.ok(agentsEntry);
    assert.equal(agentsEntry.bloated, true);

    assert.equal(report.hotspots.exactDuplicateGroups.length, 1);
    assert.equal(report.hotspots.bannerHotspots.length, 2);
    assert.equal(report.hotspots.silentCatchHotspots.length, 2);
    assert.equal(report.hotspots.todoHotspots.length, 2);
    assert.equal(report.hotspots.scratchDocs.length, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("validate-skills succeeds on this repository", () => {
  const output = runNode(VALIDATE_SKILLS);
  assert.match(output, /All 3 skills validated successfully\./);
});
