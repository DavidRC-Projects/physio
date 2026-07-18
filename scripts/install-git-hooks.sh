#!/usr/bin/env bash
# Install a pre-commit hook that blocks committing secrets.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
HOOK_DIR="$ROOT/.git/hooks"

if [[ ! -d "$ROOT/.git" ]]; then
  echo "No git repo yet. Run: git init && bash scripts/install-git-hooks.sh"
  exit 1
fi

mkdir -p "$HOOK_DIR"
cat > "$HOOK_DIR/pre-commit" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

# Block staging real env/credential files (.env.example is allowed)
blocked=$(git diff --cached --name-only | grep -E '(^|/)\.env$|(^|/)\.env\.(local|development|production|test|staging)(\..*)?$|credentials.*\.json|\.pem$|\.p12$' || true)
if [[ -n "$blocked" ]]; then
  echo "Refusing to commit env/credential files:"
  echo "$blocked"
  echo "Use .env.example for placeholders only."
  exit 1
fi

npm run security:check
EOF

chmod +x "$HOOK_DIR/pre-commit"
echo "Installed pre-commit secret scan at .git/hooks/pre-commit"
