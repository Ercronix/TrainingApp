#!/usr/bin/env bash
# Stop: when Claude edited frontend files this turn (recorded by lint-edited-file.sh), typecheck
# the frontend and run the Jest tests related to those files before Claude reports back. On a
# failure Claude is sent back to fix it, once: if it still fails, the user is told instead, so a
# problem Claude can't fix doesn't loop.
set -uo pipefail

input=$(cat)
session=$(jq -r '.session_id // "default"' <<<"$input")
retried=$(jq -r '.stop_hook_active // false' <<<"$input")
edits="${TMPDIR:-/tmp}/claude-frontend-edits-$session"
[ -s "$edits" ] || exit 0

root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel)}"
cd "$root/frontend" || exit 0

# Files edited this turn that still exist (a deleted one has no related tests to find)
mapfile -t files < <(sort -u "$edits" | while read -r f; do [ -f "$f" ] && echo "$f"; done)

problems=""
if ! out=$(npx --no-install tsc --noEmit 2>&1); then
  problems+=$'npx tsc --noEmit failed:\n'"$(grep -v '^npm notice' <<<"$out" | head -40)"$'\n\n'
fi
if printf '%s\n' "${files[@]}" | grep -q "/frontend/e2e/"; then
  if ! out=$(npx --no-install tsc --noEmit -p e2e 2>&1); then
    problems+=$'npx tsc --noEmit -p e2e failed:\n'"$(grep -v '^npm notice' <<<"$out" | head -40)"$'\n\n'
  fi
fi
if [ ${#files[@]} -gt 0 ]; then
  if ! out=$(npx --no-install jest --ci --silent --passWithNoTests --findRelatedTests "${files[@]}" 2>&1); then
    problems+=$'Jest tests related to the edited files failed:\n'"$(grep -v '^npm notice' <<<"$out" | tail -60)"$'\n'
  fi
fi

if [ -z "$problems" ]; then
  rm -f "$edits"
  exit 0
fi

if [ "$retried" = "true" ]; then
  # Already sent back once this turn: tell the user rather than loop
  rm -f "$edits"
  jq -n --arg m "Frontend checks still fail after Claude's edits:"$'\n'"$problems" '{systemMessage: $m}'
  exit 0
fi

jq -n --arg r "Frontend checks failed for the files you edited. Fix these before finishing (or say why they can't be fixed):"$'\n\n'"$problems" \
  '{decision: "block", reason: $r}'
exit 0
