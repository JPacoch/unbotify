#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const IGNORED_DIRS = new Set([
  ".git", "node_modules", "dist", "build", "out", ".next", ".nuxt",
  "target", "__pycache__", ".venv", "venv", "vendor", "coverage", ".turbo"
]);

const CODE_EXTS = new Set([
  ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx",
  ".py", ".go", ".rs", ".java", ".kt", ".rb", ".php", ".cs", ".cpp", ".c", ".h", ".sh"
]);

const DOC_EXTS = new Set([".md", ".mdx", ".rst", ".txt"]);

const AGENT_FILE_NAMES = new Set([
  "AGENTS.md",
  "AGENTS.override.md",
  "CLAUDE.md",
  "SKILL.md",
  ".cursorrules",
  "copilot-instructions.md"
]);

const BANNER_COMMENT = /^\s*(?:\/\/|#|\/\*)\s*[=\-*~#]{8,}/;
const SILENT_CATCH = /\bcatch\s*(?:\([^)]*\))?\s*\{\s*(?:\/\/[^\n]*)?\s*\}|\bexcept(?:\s+[^:]+)?:\s*(?:pass|\.\.\.)\s*$/;
const TODO_PLACEHOLDER = /\b(?:TODO|FIXME|HACK|XXX)\b/i;
const SCRATCH_MD_NAME = /(?:^|[-_])(?:summary|notes|report|draft|plan|final|temp|tmp|scratch)(?:[-_.]|$)/i;

function parseArgs(argv) {
  let json = false;
  let target = ".";
  for (const arg of argv) {
    if (arg === "--json") {
      json = true;
    } else if (arg === "-h" || arg === "--help") {
      console.log("Usage: node audit-repo.mjs [--json] [repo-path]");
      console.log("Collects read-only repository signals for unbotify-codebase.");
      process.exit(0);
    } else {
      target = arg;
    }
  }
  return { json, target: path.resolve(target) };
}

function listFiles(root) {
  try {
    const out = execFileSync("git", ["-C", root, "ls-files", "-z"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
    const tracked = out.split("\0").filter(Boolean);
    if (tracked.length > 0) {
      return { source: "git", files: tracked };
    }
  } catch {
    // Fall back to filesystem walk when not inside a git repository.
  }

  const files = [];
  function walk(dir, relPrefix) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(full, rel);
      } else if (entry.isFile()) {
        files.push(rel);
      }
    }
  }
  walk(root, "");
  return { source: "fs", files: files.sort() };
}

function detectManifests(root, files) {
  const fileSet = new Set(files);
  const manifests = [];
  const verificationCommands = [];

  if (fileSet.has("package.json")) {
    manifests.push("package.json");
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
      const scripts = pkg.scripts || {};
      for (const key of Object.keys(scripts)) {
        if (/^(test|lint|typecheck|type-check|check|build|format:check|knip)/i.test(key)) {
          verificationCommands.push({ source: "package.json", command: `npm run ${key}`, script: scripts[key] });
        }
      }
    } catch {
      // Ignore invalid JSON.
    }
  }
  if (fileSet.has("pyproject.toml")) {
    manifests.push("pyproject.toml");
    const raw = fs.readFileSync(path.join(root, "pyproject.toml"), "utf8");
    if (/ruff/i.test(raw)) verificationCommands.push({ source: "pyproject.toml", command: "ruff check ." });
    if (/pytest/i.test(raw)) verificationCommands.push({ source: "pyproject.toml", command: "pytest" });
    if (/mypy/i.test(raw)) verificationCommands.push({ source: "pyproject.toml", command: "mypy ." });
  }
  if (fileSet.has("Cargo.toml")) {
    manifests.push("Cargo.toml");
    verificationCommands.push({ source: "Cargo.toml", command: "cargo test" });
    verificationCommands.push({ source: "Cargo.toml", command: "cargo clippy --all-targets" });
  }
  if (fileSet.has("go.mod")) {
    manifests.push("go.mod");
    verificationCommands.push({ source: "go.mod", command: "go test ./..." });
    verificationCommands.push({ source: "go.mod", command: "go vet ./..." });
  }
  if (fileSet.has("Makefile")) {
    manifests.push("Makefile");
  }

  return { manifests, verificationCommands };
}

function isAgentInstructionFile(relPath) {
  const base = path.basename(relPath);
  if (AGENT_FILE_NAMES.has(base)) return true;
  if (relPath.startsWith(".github/instructions/") && base.endsWith(".instructions.md")) return true;
  if (relPath.startsWith(".cursor/rules/")) return true;
  return false;
}

function isLikelyText(buf) {
  const len = Math.min(buf.length, 4096);
  for (let i = 0; i < len; i++) {
    if (buf[i] === 0) return false;
  }
  return true;
}

function audit(root) {
  const { source, files } = listFiles(root);
  const { manifests, verificationCommands } = detectManifests(root, files);

  const extCounts = new Map();
  const agentFiles = [];
  const bannerHotspots = [];
  const silentCatchHotspots = [];
  const todoHotspots = [];
  const largeDocs = [];
  const scratchDocs = [];
  const hashGroups = new Map();

  let totalScannedTextFiles = 0;

  for (const rel of files) {
    const full = path.join(root, rel);
    let stat;
    try {
      stat = fs.statSync(full);
    } catch {
      continue;
    }
    if (!stat.isFile()) continue;

    const ext = path.extname(rel).toLowerCase() || "(no-ext)";
    extCounts.set(ext, (extCounts.get(ext) || 0) + 1);

    // Skip very large files (> 1 MB) for text scanning.
    if (stat.size > 1024 * 1024) continue;
    const buf = fs.readFileSync(full);
    if (!isLikelyText(buf)) continue;
    totalScannedTextFiles++;

    if (stat.size > 0) {
      const digest = crypto.createHash("sha256").update(buf).digest("hex");
      const list = hashGroups.get(digest) || [];
      list.push(rel);
      hashGroups.set(digest, list);
    }

    const content = buf.toString("utf8");
    const lines = content.split(/\r?\n/);

    if (isAgentInstructionFile(rel)) {
      agentFiles.push({
        path: rel,
        lines: lines.length,
        bloated: lines.length > 200
      });
    }

    if (DOC_EXTS.has(ext)) {
      if (lines.length > 300) {
        largeDocs.push({ path: rel, lines: lines.length });
      }
      const base = path.basename(rel);
      if (!isAgentInstructionFile(rel) && base.toLowerCase() !== "readme.md" && SCRATCH_MD_NAME.test(base)) {
        scratchDocs.push({ path: rel, lines: lines.length });
      }
    }

    if (CODE_EXTS.has(ext)) {
      let banners = 0;
      let todos = 0;
      for (const line of lines) {
        if (BANNER_COMMENT.test(line)) banners++;
        if (TODO_PLACEHOLDER.test(line)) todos++;
      }
      const silentCatches = (content.match(new RegExp(SILENT_CATCH.source, "gm")) || []).length;

      if (banners > 0) bannerHotspots.push({ path: rel, count: banners });
      if (silentCatches > 0) silentCatchHotspots.push({ path: rel, count: silentCatches });
      if (todos > 0) todoHotspots.push({ path: rel, count: todos });
    }
  }

  const exactDuplicateGroups = [...hashGroups.values()].filter((g) => g.length > 1);
  const topExtensions = [...extCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([ext, count]) => ({ ext, count }));

  return {
    root,
    fileSource: source,
    totalFiles: files.length,
    totalScannedTextFiles,
    topExtensions,
    manifests,
    verificationCommands,
    agentFiles,
    hotspots: {
      exactDuplicateGroups,
      bannerHotspots: bannerHotspots.sort((a, b) => b.count - a.count).slice(0, 15),
      silentCatchHotspots: silentCatchHotspots.sort((a, b) => b.count - a.count).slice(0, 15),
      todoHotspots: todoHotspots.sort((a, b) => b.count - a.count).slice(0, 15),
      largeDocs: largeDocs.sort((a, b) => b.lines - a.lines).slice(0, 15),
      scratchDocs
    }
  };
}

function formatText(report) {
  const out = [];
  out.push(`Repo audit signals: ${report.root}`);
  out.push(`Files: ${report.totalFiles} (via ${report.fileSource}), text scanned: ${report.totalScannedTextFiles}`);
  out.push(
    `Extensions: ${report.topExtensions.map((e) => `${e.ext}(${e.count})`).join(", ") || "none"}`
  );
  out.push(`Manifests: ${report.manifests.join(", ") || "none detected"}`);

  if (report.verificationCommands.length > 0) {
    out.push("Detected verification commands:");
    for (const v of report.verificationCommands) {
      out.push(`- ${v.command} (${v.source})`);
    }
  } else {
    out.push("Detected verification commands: none");
  }

  if (report.agentFiles.length > 0) {
    out.push("Agent instruction and skill files:");
    for (const f of report.agentFiles) {
      const flag = f.bloated ? " [>200 lines: review for bloat]" : "";
      out.push(`- ${f.path} (${f.lines} lines)${flag}`);
    }
  } else {
    out.push("Agent instruction and skill files: none");
  }

  const h = report.hotspots;
  out.push("Hotspots (verify in context before editing):");
  if (h.exactDuplicateGroups.length > 0) {
    out.push(`- Exact duplicate files (${h.exactDuplicateGroups.length} groups):`);
    for (const group of h.exactDuplicateGroups.slice(0, 10)) {
      out.push(`  * ${group.join(" == ")}`);
    }
  }
  if (h.bannerHotspots.length > 0) {
    out.push(
      `- Decorative banner comments: ${h.bannerHotspots.map((x) => `${x.path}(${x.count})`).join(", ")}`
    );
  }
  if (h.silentCatchHotspots.length > 0) {
    out.push(
      `- Empty/silent catch blocks: ${h.silentCatchHotspots.map((x) => `${x.path}(${x.count})`).join(", ")}`
    );
  }
  if (h.todoHotspots.length > 0) {
    out.push(`- TODO/FIXME lines: ${h.todoHotspots.map((x) => `${x.path}(${x.count})`).join(", ")}`);
  }
  if (h.largeDocs.length > 0) {
    out.push(`- Large docs (>300 lines): ${h.largeDocs.map((x) => `${x.path}(${x.lines}L)`).join(", ")}`);
  }
  if (h.scratchDocs.length > 0) {
    out.push(`- Possible scratch docs: ${h.scratchDocs.map((x) => `${x.path}(${x.lines}L)`).join(", ")}`);
  }
  if (
    h.exactDuplicateGroups.length === 0 &&
    h.bannerHotspots.length === 0 &&
    h.silentCatchHotspots.length === 0 &&
    h.todoHotspots.length === 0 &&
    h.largeDocs.length === 0 &&
    h.scratchDocs.length === 0
  ) {
    out.push("- None flagged by quick scan.");
  }

  return out.join("\n");
}

const { json, target } = parseArgs(process.argv.slice(2));
const report = audit(target);

if (json) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(formatText(report));
}
