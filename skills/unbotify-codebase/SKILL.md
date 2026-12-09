---
name: unbotify-codebase
description: Audit an entire repository for AI-generated slop (dead code, orphan files, duplicate helpers, premature abstractions, doc bloat and stale AGENTS.md or CLAUDE.md instructions) and run approved cleanup refactors in small verified batches. Use only when asked to audit, clean up or deslop a whole codebase or repository. Do not use for single files or git diffs (use unbotify-code) or standalone prose (use unbotify-writing).
license: MIT
compatibility: Works with any Agent Skills-compatible coding agent. Optional audit script requires Node.js 22+.
metadata:
  author: JPacoch
  version: "1.0.1"
  repository: https://github.com/JPacoch/unbotify
  category: code-quality
  keywords: "codebase-audit, dead-code, repo-cleanup, deslop, refactor, agents-md, best-practices"
---

# Unbotify Codebase

Audit a repository for accumulated AI slop and clean it up in small, independently verified batches without breaking behavior or creating an unreviewable diff.

## Phase 1: Read-only audit

Do not modify any files during Phase 1.

1. **Pre-fetch repository signals:**
   Run the bundled reconnaissance script first to gather manifests, verification commands, agent instruction files and slop hotspots in one pass:
   ```bash
   node scripts/audit-repo.mjs .
   ```
   If Node.js is unavailable, inspect git-tracked files and root manifests directly.

2. **Run existing deterministic analyzers (read-only):**
   Before relying on manual search, check what static tools the repository already has (linters, typecheckers, dead-code tools like `knip`, `ruff`, `cargo clippy`, `go vet`) and run read-only checks to capture concrete evidence.

3. **Evaluate against the audit rubric:**
   Read `references/audit-checklist.md` and inspect five areas:
   - Dead files, orphan exports, unused dependencies and leftover agent scratch artifacts.
   - Duplicate helpers and premature abstractions accumulated across multi-turn AI sessions.
   - Documentation and README bloat (stale generated guides, AI-slop prose).
   - Agent instruction and skill hygiene (`AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, local `SKILL.md` files): flag files over 200 lines, contradictory or stale rules, over-broad skill triggers and redundant handholding.
   - Missing deterministic guardrails where prose instructions are trying to do a linter or CI check's job.

4. **Present a prioritized Audit Report and pause:**
   Group findings into concrete, reviewable cleanup batches classified by risk:
   - **Safe / mechanical:** Unused imports, orphan scratch files, exact duplicates, comment/banner slop.
   - **Medium / structural:** Duplicate helper consolidation, single-use abstraction inlining, bloated agent instruction trimming, doc cleanup.
   - **Needs decision:** Public API changes, dependency removals, architectural refactors, or behavior-changing error handling.

   Include exact file paths, evidence and the verification command(s) for each batch. Wait for user approval before editing, unless the user explicitly requested autonomous execution of safe batches upfront.

## Phase 2: Batched, verified execution

1. **Work one cohesive batch at a time:**
   Keep each batch narrow and single-purpose (for example, dead files first, helper consolidation second, agent instructions and docs third). Do not mix structural code refactors with documentation rewrites in the same batch.

2. **Verify after every batch:**
   Run the repository's deterministic checks (tests, typecheck, linter, build) after each batch. If a check fails, read the compact failure output and fix or revert only that batch before proceeding.

3. **Optional always-on prevention setup:**
   If the user wants to prevent new slop from returning, load `references/prevention-templates.md` to add or tighten lean `AGENTS.md`, `CLAUDE.md`, or `.github/` instruction files and recommend deterministic lint/CI checks.

4. **Report completion:**
   Summarize completed batches, deleted/modified files, exact verification commands run with their outcomes and any high-risk items left for manual follow-up.
