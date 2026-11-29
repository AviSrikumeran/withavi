import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

function lineCount(file) {
  const text = readFileSync(file, "utf8");
  if (text.length === 0) return 0;
  const parts = text.split("\n");
  return text.endsWith("\n") ? parts.length - 1 : parts.length;
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git" || name === ".next") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (name === "AGENTS.md" && full !== path.join(root, "AGENTS.md")) {
      const count = lineCount(full);
      if (count > 40) errors.push(`${path.relative(root, full)} is ${count} lines (max 40)`);
    }
  }
}

const rootAgents = lineCount(path.join(root, "AGENTS.md"));
if (rootAgents > 100) errors.push(`AGENTS.md is ${rootAgents} lines (max 100)`);
walk(root);

function frontmatter(text) {
  if (!text.startsWith("---\n")) return null;
  const end = text.indexOf("\n---\n", 4);
  if (end < 0) return null;
  const block = text.slice(4, end);
  const value = (key) => {
    const match = block.match(new RegExp(`^${key}:\\s*(.*)$`, "m"));
    if (!match) return "";
    return match[1].trim().replace(/^["']|["']$/g, "");
  };
  return { title: value("title"), date: value("date"), summary: value("summary") };
}

function sentences(summary) {
  return summary.split(/(?<=[.!?])\s+(?=[A-Z])/).map((part) => part.trim()).filter(Boolean).length;
}

function checkLinks(file, text) {
  const source = text.replace(/```[\s\S]*?```/g, "");
  const link = /\[([^\]]*)\]\(([^)]+)\)/g;
  let match;
  while ((match = link.exec(source))) {
    let target = match[2].trim().split(/\s+/)[0];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    target = decodeURIComponent(target.split("#")[0]);
    if (!target) continue;
    const resolved = path.resolve(path.dirname(file), target);
    if (!existsSync(resolved)) {
      errors.push(`${path.relative(root, file)} broken link ${match[2]}`);
    }
  }
}

const research = path.join(root, "docs", "research");
for (const name of readdirSync(research)) {
  if (!name.endsWith(".md") || name === "README.md") continue;
  const file = path.join(research, name);
  const text = readFileSync(file, "utf8");
  const meta = frontmatter(text);
  if (!meta) {
    errors.push(`${name} missing frontmatter`);
    continue;
  }
  if (!meta.title) errors.push(`${name} missing title`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) errors.push(`${name} date must be YYYY-MM-DD`);
  if (!meta.summary) errors.push(`${name} missing summary`);
  else if (sentences(meta.summary) > 2) {
    errors.push(`${name} summary has ${sentences(meta.summary)} sentences (max 2)`);
  }
  if (lineCount(file) > 4000) errors.push(`${name} is over 4000 lines`);
  checkLinks(file, text);
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("docs-lint ok");
