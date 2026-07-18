#!/usr/bin/env node
/**
 * Fail if real secrets appear in files that could be committed.
 * Run: npm run security:check
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "coverage",
  ".vite",
  ".cache",
  "tmp",
  "temp",
  ".tmp",
]);

const SKIP_FILES = new Set([
  ".env",
  ".DS_Store",
]);

// Real-looking secrets (placeholders like sk_test_... are allowed)
const PATTERNS = [
  {
    name: "Stripe secret key",
    re: /\bsk_(?:test|live)_[A-Za-z0-9]{16,}\b/g,
  },
  {
    name: "Stripe restricted key",
    re: /\brk_(?:test|live)_[A-Za-z0-9]{16,}\b/g,
  },
  {
    name: "Stripe webhook secret",
    re: /\bwhsec_[A-Za-z0-9]{16,}\b/g,
  },
  {
    name: "Stripe publishable key",
    re: /\bpk_(?:test|live)_[A-Za-z0-9]{16,}\b/g,
  },
  {
    name: "DB URL with password",
    re: /postgres(?:ql)?:\/\/[^:\s/]+:[^@\s/]+@/gi,
  },
  {
    name: "AWS access key",
    re: /\bAKIA[0-9A-Z]{16}\b/g,
  },
  {
    name: "Private key block",
    re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
  },
];

const PLACEHOLDER_HINTS = [
  "...",
  "your_",
  "change_me",
  "example",
  "xxxx",
  "missing",
];

function isPlaceholder(match) {
  const lower = match.toLowerCase();
  return PLACEHOLDER_HINTS.some((h) => lower.includes(h));
}

function shouldSkipFile(relPath, name) {
  if (SKIP_FILES.has(name)) return true;
  if (name.startsWith(".env.") && name !== ".env.example") return true;
  if (name.endsWith(".pem") || name.endsWith(".key") || name.endsWith(".p12")) {
    return true;
  }
  // Local env is ignored; never scan it as a commit candidate
  if (name === ".env" || relPath === ".env") return true;
  return false;
}

function walk(dir, out = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }

  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full);

    if (entry.isDirectory()) {
      walk(full, out);
      continue;
    }

    if (shouldSkipFile(rel, entry.name)) continue;

    // Skip binaries / large assets
    if (/\.(png|jpe?g|gif|webp|ico|woff2?|mp4|zip|gz)$/i.test(entry.name)) {
      continue;
    }

    out.push(full);
  }
  return out;
}

const findings = [];

for (const file of walk(root)) {
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch {
    continue;
  }

  // Skip if file looks binary
  if (text.includes("\u0000")) continue;

  for (const { name, re } of PATTERNS) {
    re.lastIndex = 0;
    let match;
    while ((match = re.exec(text)) !== null) {
      if (isPlaceholder(match[0])) continue;
      findings.push({
        file: path.relative(root, file),
        type: name,
        sample: `${match[0].slice(0, 12)}…`,
      });
    }
  }
}

if (findings.length > 0) {
  console.error("Secret scan FAILED — remove these before committing:\n");
  for (const f of findings) {
    console.error(`  ${f.file}: ${f.type} (${f.sample})`);
  }
  console.error(
    "\nSecrets belong only in .env (gitignored). See .env.example for placeholders.",
  );
  process.exit(1);
}

console.log("Secret scan passed — no real secrets found in tracked source paths.");
