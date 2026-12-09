# Behavior preservation and verification

Deslopping code only succeeds if the simplified code behaves identically to the original and reduces, rather than increases, the review and verification burden.

## Behavior-preservation invariants

Before removing any line, check whether it affects:
1. **Public API signatures:** Exported function names, parameter order/types, return types, default values, and re-exports.
2. **Error contracts:** Thrown error classes, HTTP status mappings, exit codes, and sentinel return values relied on by callers or tests.
3. **Side-effect order:** Logging required for observability/auditing, metrics emission, lock acquisition, or state mutations.
4. **Boundary edge cases:** Empty inputs, `0` vs `null`/`undefined`, Unicode strings, timezone/date handling, and concurrency timing.

If simplifying something requires changing any of the above, stop and ask the user rather than silently altering behavior.

## Deterministic verification order

Run the tightest feedback loop available in the repository:

1. **Targeted tests:** Run the test file(s) covering the modified code first.
2. **Typecheck:** Run the static typechecker (`tsc --noEmit`, `mypy`, `pyright`, `cargo check`, `go vet`, etc.).
3. **Linter / formatter check:** Run the project's configured linter (`eslint`, `ruff`, `clippy`, `golangci-lint`) to ensure clean imports and style compliance.
4. **Diff inspection:** Run `git diff` on the touched files and confirm every hunk removes genuine slop rather than churning unrelated whitespace or imports.

## When verification tools are missing or broken

- Do not claim tests pass if you did not run them.
- If a test suite cannot run in the current environment (missing DB, missing toolchain, pre-existing failures), report the exact command attempted and why it could not verify the change.
- Keep edits extra conservative when no automated tests cover the modified file: prioritize safe local cleanups (comment slop, dead locals, trivial control-flow flattening) over structural inlining.
