# AGENTS.md

Repository instructions for agents working on `unbotify`.

## Layout

- `skills/<skill-name>/SKILL.md`: Skill entry points conforming to the Agent Skills spec (`name` must match parent folder name, lowercase alphanumeric + hyphens, <= 64 chars; `description` <= 1,024 chars with narrow, non-overlapping triggers).
- `skills/<skill-name>/references/`: Deep reference checklists loaded on demand.
- `skills/<skill-name>/scripts/`: Zero-dependency ESM Node.js 22+ helper scripts.

## Verification

Run these checks after editing skills or scripts:

```bash
node scripts/validate-skills.mjs
node --test tests/*.test.mjs
node skills/unbotify-writing/scripts/scan-prose.mjs README.md
node skills/unbotify-codebase/scripts/audit-repo.mjs .
npx skills add . --list
```

## Editing standards

- Keep `SKILL.md` bodies short and procedural; move long catalogs and templates into `references/`.
- Keep trigger descriptions mutually exclusive across `unbotify-writing`, `unbotify-code`, and `unbotify-codebase`.
- Dogfood anti-slop rules across all repository prose: plain language, sentence-case headings, no brochure puffery, no emoji bullets, no tacked-on summary paragraphs.
- Keep helper scripts free of external npm dependencies so they run cleanly wherever `npx skills` runs.
