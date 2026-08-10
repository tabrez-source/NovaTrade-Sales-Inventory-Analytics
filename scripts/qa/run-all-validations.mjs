#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(process.argv[2] || ".");

const checks = [
  ["Repository package", "validate-repository-package.mjs"],
  ["PBIP repository", "validate-pbip-repository.mjs"],
  ["Executive Overview", "validate-executive-checkpoint.mjs", "--no-write"],
  ["Sales Performance", "validate-sales-checkpoint.mjs"],
  ["Product Performance", "validate-product-checkpoint.mjs"],
  ["Inventory Operations", "validate-inventory-checkpoint.mjs"],
  ["Management Insights", "validate-management-checkpoint.mjs"],
  ["Report governance", "validate-governance-checkpoint.mjs"],
  ["Dynamic RLS", "validate-rls-governance-checkpoint.mjs"],
  ["All-time RLS page", "validate-rls-validation-all-time.mjs"],
  ["Final polish", "validate-final-polish-checkpoint.mjs"],
  ["Static readability", "validate-static-readability.mjs"],
];

const results = [];

for (const [name, script, ...extraArgs] of checks) {
  const scriptPath = path.join(import.meta.dirname, script);
  process.stdout.write(`\n## ${name}\n\n`);

  const result = spawnSync(process.execPath, [scriptPath, root, ...extraArgs], {
    cwd: root,
    encoding: "utf8",
  });

  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);

  const exitCode = result.status ?? 1;
  results.push({ name, exitCode });
}

const failed = results.filter(({ exitCode }) => exitCode !== 0);

process.stdout.write("\n## Validation summary\n\n");
process.stdout.write(`${JSON.stringify({
  status: failed.length === 0 ? "passed" : "failed",
  checks: results.length,
  passed: results.length - failed.length,
  failed: failed.map(({ name }) => name),
}, null, 2)}\n`);

process.exitCode = failed.length === 0 ? 0 : 1;
