---
name: unbotify-writing
description: Rewrite or edit prose to remove AI writing patterns, stylometric uniformity, and formatting tells while preserving facts and voice. Use only when asked to humanize, deslop, or edit natural-language text such as READMEs, docs, articles, emails, or PR descriptions. Do not use for refactoring source code (use unbotify-code) or auditing a repository (use unbotify-codebase).
license: MIT
compatibility: Works with any Agent Skills-compatible coding agent. Optional scanner script requires Node.js 22+.
metadata:
  author: JPacoch
  version: "1.0.0"
  repository: https://github.com/JPacoch/unbotify
---

# Unbotify Writing

Remove machine-generated phrasing, rhythmic uniformity, and formatting tells from prose while keeping factual accuracy, technical detail, and the author's intended register intact.

## Workflow

1. **Measure before editing (for text over 150 words):**
   Run the bundled scanner when available to collect objective stylometric and formatting signals before changing anything:
   ```bash
   node scripts/scan-prose.mjs <path-to-file>
   ```
   Or pipe text via stdin. Treat every flag as a signal to judge in context, not a mechanical find-and-replace rule.

2. **Load references as needed:**
   - Read `references/writing-tells.md` for Wikipedia's *Signs of AI writing* categories, concrete rewrites, and false-positive caveats.
   - Read `references/linguistic-signals.md` for longer documents where sentence uniformity, low lexical richness, or domain-mismatched tone is the main issue.

3. **Lock in register and invariants:**
   Identify the target register (practical for READMEs and docs, direct for emails, natural and specific for essays). Never overcorrect into forced slang, fake casualness, or chopped fragments. Preserve all code blocks, commands, URLs, citations, numbers, and technical terms. Never invent facts to replace deleted filler.

4. **Cut content and structural slop first:**
   - Delete chatbot artifacts ("Certainly!", "Here is a breakdown:", "Let me know if...") and generic closing paragraphs that only restate the text.
   - Cut inflated significance, press-release puffery, vague attributions ("experts note", "widely regarded"), and false ranges ("from X to Y" where X and Y are not on a real scale).
   - Remove tacked-on participial `-ing` clauses ("...ensuring smooth adoption", "...highlighting the importance of...").
   - Replace repetitive negative parallelisms ("It is not just X, it is Y") and compulsive rule-of-three groupings with direct statements.
   - Drop hollow transitions at the start of consecutive paragraphs ("Furthermore", "Moreover", "Additionally", "In conclusion").

5. **Fix lexical and rhythmic uniformity:**
   - Replace clusters of overused AI filler words with plain, specific verbs and nouns.
   - Stop cycling awkward synonyms for the same concrete subject ("the tool" -> "the platform" -> "the offering"); repeat the clear term or use a pronoun.
   - Vary sentence length and paragraph openings so consecutive sentences do not share the same cadence or clause template.

6. **Clean punctuation and formatting tells:**
   - Replace dense em-dash asides with commas, periods, or parentheses where they read more naturally.
   - Convert unnecessary Title Case subheadings to sentence case unless the target house style requires title case.
   - Replace formulaic inline-header bullet lists (`- **Speed:** Runs fast.`) with plain bullets or short prose paragraphs when a list adds no clarity.
   - Strip decorative emoji bullets/prefixes and replace accidental curly quotes or non-breaking spaces in plain-text or Markdown files.

7. **Verify the edit:**
   Re-read the full piece as a human editor. For files over 150 words, re-run `node scripts/scan-prose.mjs <path-to-file>` to confirm pattern clusters dropped and sentence-length variation improved without breaking Markdown, links, or factual claims.

## Output rules

- Apply edits directly to the target file or return the rewritten text directly.
- Skip meta-commentary about what you changed unless the user asks for a diff, audit report, or explanation.
- Do not add a summary paragraph at the end of the edited piece.
