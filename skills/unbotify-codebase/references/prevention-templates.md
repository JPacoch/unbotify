# Always-on slop prevention templates

Skills run on demand. To stop new slop during day-to-day sessions without bloating agent context, keep repository instructions short, factual, and paired with deterministic tooling.

## 1. Lean `AGENTS.md` / `CLAUDE.md` snippet

Drop this block into your root `AGENTS.md` or `CLAUDE.md` alongside your real build, test, and lint commands. Keep the whole file under ~150 lines.

```markdown
## Code and prose discipline
- Match existing naming, module structure, and error-handling patterns before adding new abstractions.
- Comment only *why* (invariants, constraints, workarounds); never narrate obvious syntax or add ASCII section banners.
- Avoid single-use wrapper functions, redundant internal null checks, and catch blocks that silently swallow errors.
- Keep docs and commit/PR prose plain and direct: avoid em dashes (`—`), mechanical `, and` / `, but` over-punctuation, filler buzzwords, formulaic "not just X, it's Y" framing, emoji bullets and tacked-on summary paragraphs.
```

## 2. Repository-wide `.github/copilot-instructions.md`

Keep repo-wide Copilot instructions strictly limited to universal facts (commands, architecture boundaries, error policy). Put directory- or language-specific rules into `.github/instructions/*.instructions.md`.

```markdown
# Repository instructions

## Commands
- Test: `<your test command>`
- Lint: `<your lint command>`
- Typecheck: `<your typecheck command>`

## Standards
- Reuse existing helpers in `<path>` before creating new utilities.
- Validate untrusted input at API/CLI boundaries; avoid redundant defensive checks inside typed internal helpers.
- Do not add narrating comments, decorative banners, or broad `try/catch` blocks that swallow errors.
```

## 3. Path-specific GitHub Copilot instructions

### `.github/instructions/docs.instructions.md`

```markdown
---
applyTo: "**/*.md"
---
- Write direct, factual documentation in sentence case.
- Avoid em dashes (`—`), repetitive `, and` / `, but` / `, which` textbook comma chaining, marketing puffery, robotic transitions, emoji bullets and inline-header bold bullet lists where plain prose is clearer.
- Do not add speculative summary paragraphs at the end of files.
```

### `.github/instructions/code.instructions.md`

```markdown
---
applyTo: "src/**"
---
- Prefer flat control flow with early returns over nested `if/else` blocks.
- Avoid single-use pass-through wrappers and single-implementation factories unless required as an active test seam.
- Keep comments focused on non-obvious invariants and external constraints.
```

## 4. Deterministic guardrails (enforce mechanically, not by prompt)

Prompt rules are non-deterministic. Move mechanical anti-slop rules into tools whenever possible:
- **Unused code and imports:** Configure ESLint `no-unused-vars`, `knip` in CI, `ruff` (`F401`, `F841`), or `cargo clippy -D warnings`.
- **Silent error swallowing:** Enable lint rules against empty catch blocks (`no-empty`, Ruff `E722`/`B012`).
- **Formatting and typography:** Enforce a single formatter (`prettier`, `ruff format`, `gofmt`, `rustfmt`) via pre-commit or CI so agents never churn formatting.
- **Agent lifecycle hooks:** In tools that support hooks (such as Claude Code Stop or PostToolUse hooks), run fast lint/typecheck commands automatically instead of reminding the model in prose.
