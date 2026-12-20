# Platforms

Forge runs in Cursor, Claude Code, and Codex from one copy of this plugin. This file is the one home for what differs between them. Every other forge file names Cursor's tools. On Claude Code or Codex, use the equivalent in the table below.

## Run kinds

- **Cloud run**: a Cursor Cloud agent. Only a cloud run has the `cursor-cloud` server, the built-in PR tool, `subscribe_*` event tools, and personal Cursor secrets.
- **Local run**: every other run, including local Cursor, the Cursor CLI, Claude Code, and Codex. Wherever a forge file gives a local-run branch, or a branch for a missing tool, Claude Code and Codex take it.

## Tool map

| Forge says | Cursor | Claude Code | Codex |
| --- | --- | --- | --- |
| `/forge <task>` | `/forge <task>` | `/forge:forge <task>` | `$forge:forge <task>`, or pick it from `/skills` |
| A plugin command, `/<name>` | `/<name>` | `/forge:<name>` | `$forge:source-command-<name>`: Codex turns each file in `commands/` into a skill |
| The `Task` tool | `Task` | `Agent` (formerly `Task`) | `spawn_agent`, then `wait_agent` for its result |
| `subagent_type: generalPurpose` | `generalPurpose` | `general-purpose` | `agent_type: default` (`worker` for edits, `explorer` for read-only work) |
| `forge-agent`, `forge-comment-janitor` | Listed when the plugin's agents load | `forge:forge-agent`, `forge:forge-comment-janitor` | Never listed: Codex loads custom agents only from `~/.codex/agents/*.toml`. Take the fallback: spawn `default` with "Read `<path of the subagent file>` and follow it as your role." |
| `readonly: true` | `readonly: true` | No flag: say read-only in the brief | `agent_type: explorer` |
| `run_in_background: true` | `run_in_background: true` | `run_in_background: true` | Every `spawn_agent` runs in the background |
| A model slug from the Models table | A slug the Task tool lists | `opus`, `sonnet`, or `haiku`, or a full `claude-*` model ID | A `gpt-*` model Codex lists, with `model_reasoning_effort` |
| `subscribe_github_ci`, `subscribe_github_pr`, `subscribe_timer` | Cloud runs only | None | None |
| The built-in PR tool, uploads from `/opt/cursor/artifacts/` | Cloud runs only | None | None |
| `rename-chat`, `run-info` | Cloud runs only | None | None |
| This run's transcript | `~/.cursor/projects/<workspace slug>/agent-transcripts/` | `~/.claude/projects/<cwd with every non-alphanumeric character as ->/<session id>.jsonl` | `${CODEX_HOME:-~/.codex}/sessions/<YYYY>/<MM>/<DD>/rollout-*.jsonl`, matched by its `cwd` |
| The personal `forge-config` skill | `~/.cursor/skills/forge-config/SKILL.md` | `~/.claude/skills/forge-config/SKILL.md` | `~/.agents/skills/forge-config/SKILL.md` |
| A personal skill, `<name>` | `~/.cursor/skills/<name>/` | `~/.claude/skills/<name>/` | `~/.agents/skills/<name>/` |
| An installed plugin's copy | `~/.cursor/plugins/cache/` | `~/.claude/plugins/cache/` | `${CODEX_HOME:-~/.codex}/plugins/cache/` |
| A personal Cursor secret | Cloud Agents > Secrets | An exported environment variable | An exported environment variable |
| Always-applied rules | `rules/*.mdc` | `hooks/rules-context.sh` prints them at session and subagent start | The same hook, once the user trusts it in `/hooks` |

## Without a tool

- **No event tools.** For a wait that ends on its own, arm a bounded check loop (Check loops, below). For a wait on people, or when the limits do not fit, say what you are waiting for and end the turn; the user's next message resumes the run. Never replace a subscription with a sleep inside a turn.
- **No PR tool.** Post through `gh` as `github-posting.md` describes for a local run. Evidence files reach the PR body as `../../validate-change/references/report.md`, Update the PR, says for a local run.
- **No chat rename or run name.** Take the local branch in "Name the chat" (`task.md`) and in the Agent name steps (`user-config.md`).
- **Rules not in context.** On Codex, a hook the user has not trusted yet is skipped, and the rules are missing. When this file is in context but no "always-applied rules follow" message is, read `../../../rules/*.mdc` before the first commit and tell the user to trust the hook in `/hooks`.

## Model families

Claude Code runs only Claude models and Codex only OpenAI models. Map each row of the Models table in `user-config.md` to the host:

- Claude Code: the Judgment row is `opus` and the other Claude rows are `sonnet`, at each row's effort.
- Codex: every Claude row is the strongest `gpt-*` model Codex lists, at the row's effort.

A row whose family the host lacks has no model. `forge-arena`, `forge-interrogate`, and every cross-judge then take their own branch for a missing family, and the report says once that the run had one model family.

## Check loops

Events come first. Where `subscribe_github_ci`, `subscribe_github_pr` and `subscribe_timer` exist (Cursor Cloud), wait on them and run no loop.

Without event tools, a check loop is allowed for a wait that ends on its own: CI on a push, a bot review, a deploy, a visual diff run. A wait on people (`Approval` queued, a reviewer's answer) is never looped. Set the one approval-deadline timer if the platform has it, otherwise end the turn.

Every loop has all of these limits:

- **Exit predicate**, stated before the first check and checkable: CI finished on the head SHA, the review posted, the PR merged or closed.
- **Interval** of 5 minutes or more. 20 minutes or more when the wait is a full CI run.
- **Cap** of 6 checks and 3 hours, whichever comes first. At the cap, say what is still pending and end the turn. The user resumes it or arms a new loop.
- **Cheap check.** One read, for example `gh pr view <url> --json statusCheckRollup,reviewDecision,state`. Act only when the state changed. When nothing changed, say nothing.
- **One loop at a time** per run, never nested, armed with the platform's own scheduler (Claude Code `/loop` or a scheduled wake-up). No `sleep` inside a turn.
- **Stops** at the first of: predicate true, PR merged or closed, cap reached, a user message that changes the plan.

Each check wakes the session and re-reads its whole context, so a long session pays the most. Before arming a loop, tell the user in one line: the predicate, the interval, the cap, and that each check re-reads this session. Ask first when the loop would exceed a limit above, when the session is already large, or when a second loop would run beside it. Spend is the user's call.
