#!/bin/sh
# Prints every alwaysApply rule in rules/*.mdc, frontmatter stripped, as hook context for hosts that have no .mdc rules (Claude Code, Codex).
# Usage: sh rules-context.sh <hook event name>. Prints one JSON object on stdout.
set -eu

event="${1:-SessionStart}"
root="${CLAUDE_PLUGIN_ROOT:-${PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}}"

for f in "$root"/rules/*.mdc; do
	[ -f "$f" ] || continue
	awk '
		NR == 1 && $0 == "---" { fm = 1; next }
		fm && $0 == "---" { fm = 0; body = 1; next }
		fm && /^alwaysApply:[ \t]*true[ \t]*$/ { always = 1; next }
		fm { next }
		always && body { print }
	' "$f"
	printf '\n'
done | awk -v event="$event" '
	BEGIN { text = "The forge plugin'"'"'s always-applied rules follow. Follow them as you would a project rule.\\n\\n" }
	{
		gsub(/\\/, "\\\\")
		gsub(/"/, "\\\"")
		gsub(/\t/, "\\t")
		gsub(/\r/, "")
		text = text $0 "\\n"
	}
	END { printf "{\"hookSpecificOutput\":{\"hookEventName\":\"%s\",\"additionalContext\":\"%s\"}}\n", event, text }
'
