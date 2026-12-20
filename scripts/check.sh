#!/usr/bin/env bash
# Runs every check CI runs. Needs Node 22 and network access for the pinned plugin validators.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

TEMPLATE_SHA=46216072ac5750f782f95bb325b4d12b7c3ae9c9
PLUGINS_SHA=8ecfb19f844b67a4bc7af7f66c366d57bc7b6d2b
CLAUDE_CODE_VERSION=2.1.327
CODEX_VERSION=0.170.0
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

echo "== check-skills"
node skills/forge/scripts/check-skills.mjs skills
node skills/forge/scripts/check-skills.mjs templates

echo "== check-plan"
node skills/forge/scripts/check-plan.mjs tests/fixtures/plan-valid.md
set +e
node skills/forge/scripts/check-plan.mjs tests/fixtures/plan-invalid.md >/dev/null
code=$?
set -e
if [ "$code" -ne 1 ]; then
  echo "expected exit 1 from check-plan on tests/fixtures/plan-invalid.md, got $code" >&2
  exit 1
fi

echo "== check-ledger"
ledger=skills/forge/scripts/check-ledger.mjs
fixtures=tests/fixtures
expect_exit() {
  want="$1"; shift
  set +e
  node "$ledger" "$@" >/dev/null
  code=$?
  set -e
  if [ "$code" -ne "$want" ]; then
    echo "expected exit $want from check-ledger $*, got $code" >&2
    exit 1
  fi
}
expect_exit 0 "$fixtures/ledger-valid.md"
expect_exit 1 "$fixtures/ledger-invalid.md"
expect_exit 0 "$fixtures/ledger-valid.md" --report "$fixtures/ledger-report-valid.md"
expect_exit 1 "$fixtures/ledger-valid.md" --report "$fixtures/ledger-report-invalid.md"
expect_exit 1 "$fixtures/ledger-valid.md" --relay "$fixtures/ledger-relay-invalid.md"
expect_exit 0 --verdict "$fixtures/verdict-valid.md"
expect_exit 1 --verdict "$fixtures/verdict-invalid.md"

echo "== pr-description grader"
node tests/pr-description/grade.mjs --self-test

echo "== plugin layout and frontmatter (cursor/plugin-template validate-template.mjs)"
curl -fsSL "https://raw.githubusercontent.com/cursor/plugin-template/${TEMPLATE_SHA}/scripts/validate-template.mjs" -o "$tmp/validate-template.mjs"
node "$tmp/validate-template.mjs"

echo "== plugin manifests against cursor/plugins schemas"
for schema in plugin marketplace; do
  curl -fsSL "https://raw.githubusercontent.com/cursor/plugins/${PLUGINS_SHA}/schemas/${schema}.schema.json" -o "$tmp/${schema}.schema.json"
  npx --yes -p ajv-cli@5 -p ajv-formats@3 ajv validate --spec=draft7 -c ajv-formats --strict=false \
    -s "$tmp/${schema}.schema.json" -d ".cursor-plugin/${schema}.json"
done

echo "== platform manifests and rules hook"
node scripts/check-platforms.mjs

echo "== claude plugin validate (Claude Code ${CLAUDE_CODE_VERSION})"
export CLAUDE_CONFIG_DIR="$tmp/claude"
npx --yes -p "@anthropic-ai/claude-code@${CLAUDE_CODE_VERSION}" claude plugin validate . --strict
npx --yes -p "@anthropic-ai/claude-code@${CLAUDE_CODE_VERSION}" claude plugin validate .claude-plugin/marketplace.json --strict

echo "== codex plugin install and skill list (Codex ${CODEX_VERSION})"
export CODEX_HOME="$tmp/codex"
mkdir -p "$CODEX_HOME" "$tmp/codex-cwd"
codex() { npx --yes -p "@openai/codex@${CODEX_VERSION}" codex "$@"; }
codex plugin marketplace add "$PWD" >/dev/null
codex plugin add forge@forge >/dev/null
(cd "$tmp/codex-cwd" && codex debug prompt-input hi) > "$tmp/codex-prompt.json"
node scripts/check-platforms.mjs "$tmp/codex-prompt.json"
