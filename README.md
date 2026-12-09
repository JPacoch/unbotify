# unbotify

Portable [Agent Skills](https://agentskills.io/) for removing AI writing tells, cleaning up code slop and auditing repositories for accumulated bloat. Works across Antigravity, Claude Code, Codex, Cursor, GitHub Copilot, Kiro and other agents that support `SKILL.md`.

## Skills included

| Skill | Scope | What it does |
| :--- | :--- | :--- |
| `unbotify-writing` | Prose, READMEs, docs, emails, articles | Strips AI phrasing, em dashes, stylometric uniformity and formatting tells while preserving facts and voice. Includes a zero-dependency stylometric scanner (`scan-prose.mjs`). |
| `unbotify-code` | Single file, function, PR or git diff | Removes narrating comments, premature wrappers, redundant checks and silent error swallowing without changing behavior. |
| `unbotify-codebase` | Whole repository | Runs a read-only audit for dead files, duplicate helpers, doc bloat and stale agent instructions, then executes approved cleanups in small verified batches. Includes a reconnaissance script (`audit-repo.mjs`). |

The three scopes are intentionally non-overlapping so agents load only the skill that matches the task.

## Installation

### Interactive install

Pick which skills and target agents to install to:

```bash
# Project-level (current repository)
npx skills add JPacoch/unbotify

# Global (available across all projects)
npx skills add JPacoch/unbotify -g
```

### Install for specific agents or all detected agents

```bash
# Target specific agents globally
npx skills add JPacoch/unbotify -g -a antigravity claude-code codex kiro

# Install for every detected agent without prompts
npx skills add JPacoch/unbotify -g --all
```

### Install a single skill

```bash
npx skills add JPacoch/unbotify@unbotify-writing -g
npx skills add JPacoch/unbotify@unbotify-code -g
npx skills add JPacoch/unbotify@unbotify-codebase -g
```

### List or find skills

```bash
npx skills add JPacoch/unbotify --list
npx skills find unbotify
```

## Updating and managing skills

```bash
npx skills check
npx skills update -g
npx skills list -g
npx skills remove unbotify-writing -g
```

## Usage

Once installed, ask your agent naturally for the matching scope:

- *"Unbotify `README.md` and keep all code blocks and CLI commands intact."* (`unbotify-writing`)
- *"Deslop my current `git diff` without changing behavior."* (`unbotify-code`)
- *"Audit this repository for AI slop and propose cleanup batches."* (`unbotify-codebase`)

Example prose edit (`unbotify-writing`):

```text
Before: v2.1 marks a pivotal shift in our logging landscape, seamlessly empowering
        teams to unlock next-generation observability while underscoring our
        commitment to reliability.
After:  v2.1 cuts log ingestion latency by 40% and adds JSON schema validation.
```

## Always-on prevention

Skills run on demand when triggered. To prevent new slop during everyday sessions, add a short instruction block to your project's `AGENTS.md`, `CLAUDE.md`, or `.github/copilot-instructions.md` and pair it with deterministic linters and dead-code checks. Ready-to-use templates live in [`skills/unbotify-codebase/references/prevention-templates.md`](skills/unbotify-codebase/references/prevention-templates.md).

## Security

All bundled scripts use Node.js 22+ built-ins only, run locally in read-only mode and make no network calls. See [`SECURITY.md`](SECURITY.md).

## Research and references

The skills and bundled scanners draw from:

- [Wikipedia: Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) (`WP:AISIGNS`) for AI prose patterns and false-positive caveats
- El Attar et al. (2026), *A Systematic Analysis of Linguistic Features in AI-Generated English Text Detection Across Domains and Models*, Findings of IJCNLP-AACL 2026 ([`2026.findings-aacl.10`](https://aclanthology.org/2026.findings-aacl.10/))
- Chen et al. (2026), *Stylometric detection of AI-generated texts: evidence from human and machine-written essays*, *Digital Scholarship in the Humanities* ([`10.1093/llc/fqag064`](https://doi.org/10.1093/llc/fqag064))
- *From Code Completion to Agentic Development* (2026), *Data Science and Engineering* ([`10.1007/s41019-026-00371-9`](https://link.springer.com/article/10.1007/s41019-026-00371-9))
- [Agent Skills specification](https://agentskills.io/), [AGENTS.md](https://agents.md/) and [Vercel Skills CLI](https://github.com/vercel-labs/skills)
- [OpenAI: Rethinking Skills and Prompts for GPT-6 Astra](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra) and [OpenAI Codex Cookbook](https://developers.openai.com/cookbook/topic/codex)
- [Anthropic: Best Practices for Claude Code](https://code.claude.com/docs/en/best-practices)
- [GitHub Copilot custom instructions](https://docs.github.com/en/copilot/customizing-copilot/adding-repository-custom-instructions-for-github-copilot)
- [12-Factor Agents](https://github.com/humanlayer/12-factor-agents)

## License

MIT
