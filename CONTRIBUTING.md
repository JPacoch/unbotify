# Contributing to unbotify

Contributions that tighten skill instructions, reduce false positives, or improve deterministic checks are welcome.

## Standards

- Follow the Agent Skills spec: each skill lives at `skills/<skill-name>/SKILL.md`, `name` matches the folder name (lowercase alphanumeric and hyphens, <= 64 chars) and `description` stays under 1,024 chars with non-overlapping trigger boundaries.
- Keep `SKILL.md` under 200 lines; move long catalogs, rubrics and templates into `references/`.
- Keep helper scripts in `scripts/` free of npm dependencies (Node.js 22+ built-ins only), with no network calls, telemetry or shell-interpolated user input.
- Keep prose in docs, skills and PR descriptions plain and direct: no em dashes, brochure hype, emoji bullets, unnecessary Title Case headings or tacked-on summary paragraphs.

## Local checks

Run these before opening a pull request:

```bash
node scripts/validate-skills.mjs
node --test tests/*.test.mjs
node skills/unbotify-writing/scripts/scan-prose.mjs README.md
node skills/unbotify-codebase/scripts/audit-repo.mjs .
npx skills add . --list
```

## Versioning and releases

Skill versions track repository tags (`vX.Y.Z`) using Semantic Versioning:
- Patch (`v1.0.1`): typo fixes, false-positive tuning, small scanner bug fixes.
- Minor (`v1.1.0`): new reference checks, scanner metrics, or non-breaking workflow improvements.
- Major (`v2.0.0`): renamed skills or breaking changes to script CLI output or flags.

Releases can be cut in two ways:
1. **GitHub Actions UI:** Run the **Release** workflow (`workflow_dispatch`) with a target version (for example, `1.0.1`). It updates `metadata.version` across all `SKILL.md` files, promotes `[Unreleased]` in `CHANGELOG.md`, tags `v1.0.1`, pushes and creates the GitHub Release.
2. **Manual tag push:** Update `metadata.version` in every `skills/*/SKILL.md` and add a `## [X.Y.Z]` section to `CHANGELOG.md`, commit, then push tag `vX.Y.Z`. The release workflow validates version alignment and publishes the GitHub Release.
