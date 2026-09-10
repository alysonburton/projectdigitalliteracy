import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const root = process.cwd();
const failures = [];

const requiredFiles = [
  "README.md",
  "AGENTS.md",
  "ETHICAL_HYDRA.md",
  "SECURITY.md",
  "docs/WORKFLOW.md",
  ".hydra/TASK_PACKET.md",
  ".hydra/HANDOFF.md",
  ".github/pull_request_template.md",
  ".github/workflows/governance.yml",
  "scripts/check-governance.mjs",
];

const requiredHeadings = {
  ".hydra/TASK_PACKET.md": [
    "## Identity",
    "## Outcome and why",
    "## Scope",
    "## Acceptance criteria",
    "## Evidence and assumptions",
    "## Security, privacy, and accessibility",
    "## Checks",
    "## Unresolved questions",
    "## Stop conditions",
  ],
  ".hydra/HANDOFF.md": [
    "## Checkpoint",
    "## Result",
    "## Decisions and rationale",
    "## Verification",
    "## Security and residual risk",
    "## Unresolved questions",
    "## Next bounded action",
  ],
  ".github/pull_request_template.md": [
    "## Outcome and user benefit",
    "## Risk and approval",
    "## Decision rationale and evidence",
    "## Security, privacy, and accessibility",
    "## Verification",
    "## Unresolved questions",
    "## Next bounded action",
  ],
};

const bindingPhrases = [
  "Science-based or refactor",
  "All AI output is untrusted until checked",
  "Deterministic before probabilistic",
  "Lean, green machine",
  "No provider lock-in",
  "Risk-proportional review",
  "Privacy and security by design",
];

for (const file of requiredFiles) {
  try {
    const content = readFileSync(join(root, file), "utf8");
    for (const heading of requiredHeadings[file] ?? []) {
      if (!content.includes(heading)) failures.push(`${file}: missing ${heading}`);
    }
  } catch {
    failures.push(`missing required file: ${file}`);
  }
}

try {
  const constitution = readFileSync(join(root, "ETHICAL_HYDRA.md"), "utf8");
  for (const phrase of bindingPhrases) {
    if (!constitution.includes(phrase)) failures.push(`ETHICAL_HYDRA.md: missing binding principle “${phrase}”`);
  }
} catch {
  // The required-file check reports this once.
}

const secretPatterns = [
  [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, "private key"],
  [/\bghp_[A-Za-z0-9]{30,}\b/, "GitHub token"],
  [/\bgithub_pat_[A-Za-z0-9_]{40,}\b/, "GitHub fine-grained token"],
  [/\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{32,}\b/, "API key"],
  [/\bAKIA[0-9A-Z]{16}\b/, "AWS access key"],
];

const scannedFiles = textFiles();
for (const file of scannedFiles) {
  const content = readFileSync(join(root, file), "utf8");
  for (const [pattern, label] of secretPatterns) {
    if (pattern.test(content)) failures.push(`${file}: possible ${label}`);
  }
}

if (failures.length) {
  console.error("Ethical Hydra governance validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Ethical Hydra governance validation passed (${requiredFiles.length} required files; ${scannedFiles.length} text files scanned).`);

function textFiles() {
  try {
    return execFileSync("git", ["ls-files"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    })
      .split("\n")
      .filter(Boolean)
      .filter(isTextCandidate);
  } catch {
    return walk(root).filter(isTextCandidate);
  }
}

function walk(directory) {
  const files = [];
  for (const name of readdirSync(directory)) {
    if ([".git", "node_modules"].includes(name)) continue;
    const absolute = join(directory, name);
    if (statSync(absolute).isDirectory()) files.push(...walk(absolute));
    else files.push(relative(root, absolute));
  }
  return files;
}

function isTextCandidate(file) {
  return ["", ".cjs", ".css", ".html", ".js", ".json", ".jsx", ".md", ".mjs", ".scss", ".ts", ".tsx", ".txt", ".yaml", ".yml"].includes(extname(file));
}
