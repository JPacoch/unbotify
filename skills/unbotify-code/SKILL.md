---
name: unbotify-code
description: Refactor and clean up AI-generated code smells, narrating comments, premature abstractions, unused code and defensive boilerplate in specific files, functions, PR reviews or a git diff without changing behavior. Use only when asked to deslop, review or simplify targeted code changes. Do not use for editing prose or docs (use unbotify-writing) or auditing an entire repository (use unbotify-codebase).
license: MIT
compatibility: Works with any Agent Skills-compatible coding agent.
metadata:
  author: JPacoch
  version: "1.0.1"
  repository: https://github.com/JPacoch/unbotify
  category: code-quality
  keywords: "deslop, refactor, code-review, cleanup, lint, best-practices, code-quality, git-diff"
---

# Unbotify Code

Remove AI-generated code bloat and make targeted code idiomatic, concise and easy to verify without changing observable behavior.

## Scope

Operate only on the files, functions, or git diff specified by the user. Do not refactor unrelated modules or perform drive-by reformatting outside the target scope.

## Workflow

1. **Read local conventions first:**
   Inspect the target file(s) and neighboring modules to match existing naming, error handling, typing and test patterns instead of introducing a new style.

2. **Load references as needed:**
   - Read `references/code-slop-patterns.md` for concrete smell patterns and false-positive boundaries (what to keep vs. cut).
   - Read `references/verification-guide.md` when behavior preservation or test selection is non-trivial.

3. **Strip comment and docstring slop:**
   - Delete comments that restate what the code already says (`// Increment counter`, `// Return result`).
   - Remove decorative section banners (`// ==============`) and boilerplate docstrings on trivial internal helpers.
   - Keep comments that explain *why* (non-obvious invariants, protocol quirks, workarounds, external constraints) and keep public API docs that follow repository conventions.

4. **Flatten unnecessary indirection and control flow:**
   - Inline single-use wrapper functions, trivial pass-through helpers and premature interfaces or factories with a single implementation (unless needed as an active test seam or public contract).
   - Remove redundant `else` blocks after `return`/`throw`, unnecessary intermediate variables and over-nested branches that simplify cleanly with guard clauses.

5. **Cut defensive boilerplate and error-handling slop:**
   - Remove redundant null, undefined, or type checks already guaranteed by the type system or internal caller contract. Keep validation at untrusted boundaries (HTTP, CLI, disk, third-party APIs).
   - Replace broad `try/catch` blocks that silently swallow errors, return fake defaults, or log-and-rethrow with the repository's real error-handling pattern.
   - Delete dead code, unused imports, unused parameters and leftover debug logging.

6. **Normalize identifiers and placeholders:**
   - Shorten overly verbose AI identifiers (`processUserAuthenticationResponseData` -> `parseAuthResponse`) to match local naming.
   - Remove generic AI placeholder comments (`// TODO: add proper error handling later`) unless tied to a real issue or requested follow-up.

7. **Verify deterministically:**
   - Run the narrowest relevant verification suite (targeted unit tests, typecheck and linter) for the modified files.
   - Inspect `git diff` to verify public signatures and runtime behavior are preserved and no unrelated lines changed.
   - If the project has no automated tests or checks, state that explicitly instead of assuming safety.

## Output rules

- Apply edits cleanly without adding dependencies or changing public APIs unless requested.
- Report the verification commands you ran (or note that none were available) and summarize what was simplified in a few concrete bullets.
