# Repository instructions

`unbotify` is a portable Agent Skills repository installable via `npx skills`.

## Standards

- Keep all documentation plain and direct: sentence-case headings, no AI filler vocabulary, no emoji bullets, and no generic summary closings.
- Keep scripts in `skills/*/scripts/` zero-dependency Node.js 22+ ESM modules.
- Verify skill discovery with `npx skills add . --list` and run the bundled scanners after edits.
