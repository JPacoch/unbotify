---
applyTo: "skills/**"
---
# Skill authoring rules

- Every `SKILL.md` must have valid YAML frontmatter with `name` matching its parent directory and a narrow `description` that explicitly states when to use and when not to use the skill.
- Follow progressive disclosure: keep `SKILL.md` concise and place detailed checklists, rubrics, and templates under `references/`.
- Avoid redundant agent handholding (such as generic reminders to check work or speculative disclaimers); specify concrete commands and clear completion rules instead.
- Do not introduce third-party npm packages in `scripts/`; use Node.js built-in modules only.
