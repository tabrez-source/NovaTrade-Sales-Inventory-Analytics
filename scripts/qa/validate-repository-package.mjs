#!/usr/bin/env node

import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.argv[2] || ".");
const issues = [];

const requiredPaths = [
  ".gitattributes",
  ".github/PULL_REQUEST_TEMPLATE.md",
  ".github/workflows/powerbi-ci.yml",
  ".gitignore",
  "CHANGELOG.md",
  "CONTRIBUTING.md",
  "LICENSE",
  "README.md",
  "SECURITY.md",
  "assets/diagrams/system-architecture.mmd",
  "assets/diagrams/star-schema.mmd",
  "assets/diagrams/rls-flow.mmd",
  "assets/diagrams/cicd-flow.mmd",
  "assets/screenshots/README.md",
  "data/sample/README.md",
  "docs/README.md",
  "docs/01-project-overview/README.md",
  "docs/02-business-requirements/README.md",
  "docs/03-solution-architecture/README.md",
  "docs/04-data-model/README.md",
  "docs/05-report-guide/README.md",
  "docs/06-kpi-and-dax-catalogue/README.md",
  "docs/07-security-and-rls/README.md",
  "docs/08-validation-and-accessibility/README.md",
  "docs/09-deployment-and-cicd/README.md",
  "docs/10-operations-and-troubleshooting/README.md",
  "docs/11-portfolio-case-study/README.md",
  "package.json",
  "powerbi/NovaTrade.pbip",
  "requirements.txt",
  "scripts/README.md",
  "scripts/qa/run-all-validations.mjs",
  "scripts/setup/initialize-local-workspace.ps1",
  "sql/README.md",
];

const expectedScreenshots = [
  "assets/screenshots/01-executive-overview.png",
  "assets/screenshots/02-sales-performance.png",
  "assets/screenshots/03-product-performance.png",
  "assets/screenshots/04-inventory-operations.png",
  "assets/screenshots/05-management-insights.png",
  "assets/screenshots/06-data-model-overview.png",
  "assets/screenshots/07-rls-validation-mumbai.png",
];

const forbiddenTopLevel = ["_brief", "NovaTrade-Private"];
const forbiddenExtensions = new Set([
  ".7z",
  ".bak",
  ".ldf",
  ".mdf",
  ".pbix",
  ".pbit",
  ".rar",
  ".trn",
  ".zip",
]);
const textExtensions = new Set([
  "",
  ".csv",
  ".json",
  ".md",
  ".mjs",
  ".pbip",
  ".pbir",
  ".pbism",
  ".ps1",
  ".py",
  ".sql",
  ".tmdl",
  ".txt",
  ".yaml",
  ".yml",
]);

function relative(file) {
  return path.relative(root, file).split(path.sep).join("/");
}

async function exists(target) {
  try {
    await stat(path.join(root, target));
    return true;
  } catch {
    return false;
  }
}

async function walk(directory, output = []) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(fullPath, output);
    else output.push(fullPath);
  }
  return output;
}

for (const requiredPath of requiredPaths) {
  if (!(await exists(requiredPath))) {
    issues.push({
      code: "required-path",
      file: requiredPath,
      message: "Required package path is missing.",
    });
  }
}

for (const forbidden of forbiddenTopLevel) {
  if (await exists(forbidden)) {
    issues.push({
      code: "forbidden-top-level",
      file: forbidden,
      message: "Private or internal working content must not be at repository root.",
    });
  }
}

const files = await walk(root);
const markdownFiles = files.filter((file) => path.extname(file) === ".md");

for (const file of files) {
  const rel = relative(file);
  const extension = path.extname(file).toLowerCase();

  if (forbiddenExtensions.has(extension)) {
    issues.push({
      code: "forbidden-extension",
      file: rel,
      message: `Repository must not contain ${extension} artifacts.`,
    });
  }

  if (/(^|\/)data\/(raw|processed|sql_load|seed)\//i.test(rel)) {
    issues.push({
      code: "full-data",
      file: rel,
      message: "Full, generated, load, or private seed data must remain outside Git.",
    });
  }

  if (!textExtensions.has(extension)) continue;
  const content = await readFile(file, "utf8");

  if (/C:\\Users\\/i.test(content)) {
    issues.push({
      code: "local-user-path",
      file: rel,
      message: "Local Windows user path found.",
    });
  }

  const emails = [
    ...content.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi),
  ].map((match) => match[0]);

  for (const email of new Set(emails)) {
    if (!email.toLowerCase().endsWith(".example")) {
      issues.push({
        code: "non-synthetic-email",
        file: rel,
        message: `Non-synthetic email found: ${email}`,
      });
    }
  }
}

const linkPattern = /!?\[[^\]]*\]\(([^)]+)\)/g;
for (const file of markdownFiles) {
  const rel = relative(file);
  const content = await readFile(file, "utf8");

  for (const match of content.matchAll(linkPattern)) {
    let target = match[1].trim();
    if (target.startsWith("<") && target.endsWith(">")) {
      target = target.slice(1, -1);
    }
    if (/^(?:https?:|mailto:|#)/i.test(target)) continue;

    target = target.split("#", 1)[0].split("?", 1)[0];
    if (!target) continue;

    try {
      target = decodeURIComponent(target);
    } catch {
      issues.push({
        code: "invalid-link-encoding",
        file: rel,
        message: `Cannot decode local link: ${match[1]}`,
      });
      continue;
    }

    const resolved = path.resolve(path.dirname(file), target);
    if (!resolved.startsWith(`${root}${path.sep}`) && resolved !== root) {
      issues.push({
        code: "link-outside-repository",
        file: rel,
        message: `Local link leaves the repository: ${match[1]}`,
      });
      continue;
    }

    try {
      await stat(resolved);
    } catch {
      issues.push({
        code: "broken-local-link",
        file: rel,
        message: `Local link target does not exist: ${match[1]}`,
      });
    }
  }
}

const readme = await readFile(path.join(root, "README.md"), "utf8");
for (const staleClaim of [
  "Complete the Power BI Desktop visual gate",
  "RLS/Service work is a future milestone",
  "nine pages",
]) {
  if (readme.toLowerCase().includes(staleClaim.toLowerCase())) {
    issues.push({
      code: "stale-readme-claim",
      file: "README.md",
      message: `README contains stale release language: ${staleClaim}`,
    });
  }
}
if (readme.includes("executive-overview-stage2")) {
  issues.push({
    code: "historical-hero",
    file: "README.md",
    message: "Historical Stage 2 screenshot must not be used as current hero evidence.",
  });
}

const missingScreenshots = [];
for (const screenshot of expectedScreenshots) {
  if (!(await exists(screenshot))) missingScreenshots.push(screenshot);
}

const result = {
  status: issues.length === 0 ? "passed" : "failed",
  issueCount: issues.length,
  evidence: {
    requiredPaths: requiredPaths.length,
    filesAudited: files.length,
    markdownFiles: markdownFiles.length,
    localLinks: markdownFiles.length === 0 ? 0 : "checked",
    releaseWarnings: missingScreenshots.length === 0
      ? []
      : [{
          code: "final-screenshots-pending",
          count: missingScreenshots.length,
          files: missingScreenshots,
        }],
  },
  issues,
};

console.log(JSON.stringify(result, null, 2));
process.exitCode = issues.length === 0 ? 0 : 1;
