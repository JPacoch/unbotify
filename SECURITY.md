# Security policy

## Execution model

`unbotify` is a set of Markdown skills and optional Node.js 22+ helper scripts (`scan-prose.mjs` and `audit-repo.mjs`):

- Helper scripts use only Node.js built-in modules (`node:fs`, `node:path`, `node:crypto`, `node:child_process`) and have zero third-party npm dependencies.
- Scripts run locally and read-only. They make no network requests, collect no telemetry, and do not modify files.
- `audit-repo.mjs` invokes `git ls-files` with fixed arguments via `execFileSync` (no shell interpolation) and falls back to filesystem traversal outside git repos.

## Reporting a vulnerability

If you find a security issue, unsafe command pattern, or prompt-injection risk in any skill or script, report it privately via [GitHub Security Advisories](https://github.com/JPacoch/unbotify/security/advisories/new) or open an issue if it is low risk.
