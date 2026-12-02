#!/usr/bin/env bash
# PostToolUse (Edit|Write): lint a frontend source file right after Claude edits it, fixing what
# ESLint can and handing the rest back to Claude. Also records the file for check-frontend.sh,
# which typechecks and runs the related tests when Claude finishes its turn.
set -uo pipefail

input=$(cat)
file=$(jq -r '.tool_input.file_path // empty' <<<"$input")
session=$(jq -r '.session_id // "default"' <<<"$input")
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel)}"
frontend="$root/frontend"

case "$file" in
  "$frontend"/node_modules/*|"$frontend"/types/api.generated.ts) exit 0 ;;
  "$frontend"/*.ts|"$frontend"/*.tsx|"$frontend"/*.js|"$frontend"/*.jsx) ;;
  *) exit 0 ;;
esac

echo "$file" >>"${TMPDIR:-/tmp}/claude-frontend-edits-$session"

cd "$frontend" || exit 0
if ! out=$(npx --no-install eslint --fix --max-warnings 0 "$file" 2>&1); then
  # Exit 2 hands stderr back to Claude to fix
  echo "ESLint (CI runs it with --max-warnings 0) still reports problems in $file after --fix:" >&2
  echo "$out" | grep -v '^npm notice' >&2
  exit 2
fi
exit 0
