#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SKILLS_DIR = path.join(ROOT, "skills");
const MAX_SKILL_LINES = 200;
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parseArgs(argv) {
  let expectedVersion = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--version" && argv[i + 1]) {
      expectedVersion = argv[i + 1].replace(/^v/, "");
      i++;
    } else if (argv[i] === "-h" || argv[i] === "--help") {
      console.log("Usage: node scripts/validate-skills.mjs [--version vX.Y.Z]");
      process.exit(0);
    }
  }
  return { expectedVersion };
}

function fail(errors) {
  for (const err of errors) {
    console.error(`ERROR: ${err}`);
  }
  process.exit(1);
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return null;
  const block = match[1];
  const getField = (key) => {
    const m = block.match(new RegExp(`^${key}:\\s*(.+)$`, "m"));
    return m ? m[1].trim().replace(/^["']|["']$/g, "") : null;
  };
  const getNestedField = (parent, key) => {
    const parentMatch = block.match(new RegExp(`^${parent}:\\s*\\r?\\n((?:[ \\t]+.+\\r?\\n?)*)`, "m"));
    if (!parentMatch) return null;
    const m = parentMatch[1].match(new RegExp(`^[ \\t]+${key}:\\s*(.+)$`, "m"));
    return m ? m[1].trim().replace(/^["']|["']$/g, "") : null;
  };
  return {
    name: getField("name"),
    description: getField("description"),
    license: getField("license"),
    version: getNestedField("metadata", "version"),
    author: getNestedField("metadata", "author")
  };
}

function validate() {
  const { expectedVersion } = parseArgs(process.argv.slice(2));
  const errors = [];

  if (expectedVersion && !SEMVER_RE.test(expectedVersion)) {
    errors.push(`Invalid --version value "${expectedVersion}" (expected semver X.Y.Z).`);
  }

  if (!fs.existsSync(SKILLS_DIR)) {
    fail(["Missing skills/ directory."]);
  }

  const skillDirs = fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  if (skillDirs.length === 0) {
    errors.push("No skill directories found under skills/.");
  }

  const seenNames = new Set();

  for (const dir of skillDirs) {
    const skillPath = path.join(SKILLS_DIR, dir, "SKILL.md");
    if (!fs.existsSync(skillPath)) {
      errors.push(`skills/${dir} is missing SKILL.md.`);
      continue;
    }

    const raw = fs.readFileSync(skillPath, "utf8");
    const lines = raw.split(/\r?\n/).length;
    if (lines > MAX_SKILL_LINES) {
      errors.push(`skills/${dir}/SKILL.md has ${lines} lines (limit ${MAX_SKILL_LINES}); move detail into references/.`);
    }

    const fm = parseFrontmatter(raw);
    if (!fm) {
      errors.push(`skills/${dir}/SKILL.md is missing valid YAML frontmatter.`);
      continue;
    }

    if (fm.name !== dir) {
      errors.push(`skills/${dir}/SKILL.md frontmatter name "${fm.name}" does not match directory "${dir}".`);
    }
    if (!fm.name || !NAME_RE.test(fm.name) || fm.name.length > 64) {
      errors.push(`skills/${dir}/SKILL.md has invalid name "${fm.name}".`);
    }
    if (seenNames.has(fm.name)) {
      errors.push(`Duplicate skill name "${fm.name}".`);
    }
    seenNames.add(fm.name);

    if (!fm.description || fm.description.length > 1024) {
      errors.push(`skills/${dir}/SKILL.md description is missing or exceeds 1024 chars.`);
    }
    if (!fm.license) {
      errors.push(`skills/${dir}/SKILL.md is missing license field.`);
    }
    if (!fm.version || !SEMVER_RE.test(fm.version)) {
      errors.push(`skills/${dir}/SKILL.md has invalid metadata.version "${fm.version}".`);
    } else if (expectedVersion && fm.version !== expectedVersion) {
      errors.push(`skills/${dir}/SKILL.md metadata.version (${fm.version}) != release version (${expectedVersion}).`);
    }

    // Check referenced local files under references/ and scripts/.
    const refMatches = raw.matchAll(/`((?:references|scripts)\/[A-Za-z0-9._/-]+)`/g);
    for (const m of refMatches) {
      const relTarget = m[1];
      const fullTarget = path.join(SKILLS_DIR, dir, relTarget);
      if (!fs.existsSync(fullTarget)) {
        errors.push(`skills/${dir}/SKILL.md references missing file "${relTarget}".`);
      }
    }

    // Syntax-check bundled scripts.
    const scriptsDir = path.join(SKILLS_DIR, dir, "scripts");
    if (fs.existsSync(scriptsDir)) {
      for (const file of fs.readdirSync(scriptsDir)) {
        if (!file.endsWith(".mjs") && !file.endsWith(".js")) continue;
        const scriptFile = path.join(scriptsDir, file);
        try {
          execFileSync(process.execPath, ["--check", scriptFile], { stdio: "pipe" });
        } catch (err) {
          errors.push(`Syntax error in skills/${dir}/scripts/${file}: ${err.stderr?.toString() || err.message}`);
        }
      }
    }

    console.log(`OK skills/${dir} (v${fm.version}, ${lines} lines, desc ${fm.description.length} chars)`);
  }

  // Verify CHANGELOG.md entry when validating a release version.
  if (expectedVersion) {
    const changelogPath = path.join(ROOT, "CHANGELOG.md");
    if (!fs.existsSync(changelogPath)) {
      errors.push("Missing CHANGELOG.md.");
    } else {
      const changelog = fs.readFileSync(changelogPath, "utf8");
      const versionHeader = new RegExp(`^## \\[${expectedVersion.replace(/\./g, "\\.")}\\]`, "m");
      if (!versionHeader.test(changelog)) {
        errors.push(`CHANGELOG.md does not contain a "## [${expectedVersion}]" section.`);
      }
    }
  }

  // Smoke-test bundled scripts.
  try {
    execFileSync(process.execPath, ["skills/unbotify-writing/scripts/scan-prose.mjs", "--json", "README.md"], {
      cwd: ROOT,
      stdio: "pipe"
    });
    execFileSync(process.execPath, ["skills/unbotify-codebase/scripts/audit-repo.mjs", "--json", "."], {
      cwd: ROOT,
      stdio: "pipe"
    });
  } catch (err) {
    errors.push(`Bundled script smoke test failed: ${err.stderr?.toString() || err.message}`);
  }

  if (errors.length > 0) {
    fail(errors);
  }
  console.log(`All ${skillDirs.length} skills validated successfully.`);
}

validate();
