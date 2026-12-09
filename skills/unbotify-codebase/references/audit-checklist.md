# Codebase audit checklist

Use this rubric during Phase 1 of `unbotify-codebase` to gather concrete, verifiable findings instead of vague impressions.

## 1. Dead files, exports, and dependencies

Prefer deterministic analyzers over manual grepping when available:
- **JavaScript / TypeScript:** `knip`, `tsc --noEmit`, ESLint unused-imports/vars rules.
- **Python:** `ruff check`, `vulture`, `mypy` or `pyright`.
- **Rust:** `cargo clippy --all-targets`, `cargo check`.
- **Go:** `go vet ./...`, `staticcheck`, `deadcode`.

Look specifically for AI-session leftovers:
- Unused files created during abandoned refactors (`*_old.*`, `*_v2.*`, `*_backup.*`, stray scripts).
- Unused helper modules, dead feature flags, and unreferenced test fixtures.
- Dependencies added during an earlier attempt that are no longer imported anywhere.

## 2. Duplicate helpers and premature abstractions

Multi-turn coding-agent sessions often re-implement small utilities instead of finding existing ones:
- Parallel utility files (`utils.ts`, `helpers.ts`, `common.ts`) implementing overlapping string, date, retry, or parsing helpers.
- Identical or near-identical wrapper functions copied across sibling modules.
- Single-implementation interfaces, abstract factories, or adapter layers with no active test fake or second consumer.
- Defensive catch-all wrappers that silently swallow errors across multiple services.

## 3. Documentation and markdown bloat

AI agents frequently leave behind redundant prose artifacts:
- Root-level clutter (`SUMMARY.md`, `IMPLEMENTATION_NOTES.md`, `CHANGES_REPORT.md`, `PLAN_FINAL.md`) that duplicates git history or issue trackers.
- Oversized `README.md` or docs full of brochure hype, inflated claims, and outdated setup commands.
- Auto-generated doc files that contradict the actual codebase.

For high-value docs that simply need prose cleanup, schedule a dedicated doc batch (or apply `unbotify-writing`) separate from code edits.

## 4. Agent instruction and skill hygiene

Informed by modern coding-agent guidance (OpenAI GPT-6 Astra prompting notes, Anthropic Claude Code best practices, AGENTS.md, and GitHub Copilot instructions):

Audit every instruction file in the repo:
- `AGENTS.md`, `AGENTS.override.md`, `CLAUDE.md`
- `.github/copilot-instructions.md` and `.github/instructions/*.instructions.md`
- `.cursorrules` / `.cursor/rules/*`, local `SKILL.md` files

Flag these specific issues:
- **Context bloat:** Root instruction files over ~200 lines that dump entire architecture manuals into every turn. Move task-specific procedures into on-demand skills or linked references.
- **Redundant handholding:** Rules that nag modern models to do basics they already do ("always remember to check your code", "make sure to run tests", generic safety disclaimers). Keep concrete repo commands and real invariants instead.
- **Stale or contradictory rules:** Outdated paths, renamed scripts, or nested `AGENTS.override.md` files conflicting with the root instructions.
- **Over-broad skill triggers:** `SKILL.md` descriptions that fire on every general task ("Use when working with code or databases") instead of narrow, explicit boundaries.
- **Unscoped Copilot rules:** Framework- or directory-specific guidance dumped into `.github/copilot-instructions.md` instead of path-scoped `.github/instructions/*.instructions.md` files with `applyTo` globs.

## 5. Agentic / LLM application architecture checks

If the repository itself builds LLM-powered workflows or agents (per *12-Factor Agents*):
- **Opaque control loops (Factor 8):** Agent frameworks running unbounded `while` loops over steps that should be explicit deterministic code.
- **Split execution and business state (Factor 5):** Separate shadow state stores drifting out of sync with the application's real state.
- **Swallowed or uncompacted errors (Factor 9):** Tool failures either crashing silently or dumping megabytes of raw traces back into context.
- **Monolithic prompts and agents (Factors 2, 10):** Giant untestable prompt strings doing unrelated jobs instead of small, focused steps with versioned prompts.

## 6. Risk classification for batches

| Risk tier | Typical changes | Approval rule |
| :--- | :--- | :--- |
| Safe / mechanical | Delete verified unused imports/locals, strip narrating comment banners, remove confirmed scratch files, fix broken markdown typography | Batch together; verify with lint/typecheck/tests |
| Medium / structural | Consolidate duplicate helpers, inline single-use wrappers, trim bloated `AGENTS.md` / docs, split path-specific Copilot instructions | One cohesive concern per batch; verify every batch |
| High / needs decision | Delete exported/public APIs, remove packages from manifests, change error contracts, refactor agent control flow | Flag explicitly in report; never execute without direct user confirmation |
