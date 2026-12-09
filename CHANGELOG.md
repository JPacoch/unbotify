# Changelog

All notable changes to `unbotify` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.1] - 2026-12-09

### Changed
- Tightened `unbotify-writing` punctuation rules to avoid em dashes almost completely and break up mechanical `, and`, `, but`, `, so` and `, which` comma chaining.
- Updated `scan-prose.mjs` to flag any em dash (`hasEmDashes`) and detect excessive comma-conjunction density (`excessiveCommaConjunctions`).
- Updated `prevention-templates.md` always-on instruction snippets with the stricter em-dash and comma-chaining rules.
- Added `metadata.category` and `metadata.keywords` to all three `SKILL.md` manifests and refined descriptions and `README.md` install examples for better `npx skills find` / `find-skills` discovery.

## [1.0.0] - 2026-12-09

### Added
- `unbotify-writing` skill with Wikipedia *Signs of AI writing* reference, 2026 linguistic/stylometric editing guide and zero-dependency `scan-prose.mjs` scanner.
- `unbotify-code` skill with code-slop pattern boundaries and behavior-preservation verification guide.
- `unbotify-codebase` skill with two-phase read-only audit workflow, always-on prevention templates (`AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, path-specific `.github/instructions/*.instructions.md`) and `audit-repo.mjs` reconnaissance script.
- Repository validation script (`scripts/validate-skills.mjs`), unit test suite (`tests/scripts.test.mjs`), `SECURITY.md`, CI workflow and release workflow.

[Unreleased]: https://github.com/JPacoch/unbotify/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/JPacoch/unbotify/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/JPacoch/unbotify/releases/tag/v1.0.0
