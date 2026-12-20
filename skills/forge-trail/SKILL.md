---
name: forge-trail
description: "Forge's decision trail for long-running, autonomous, or multi-phase work, or work the user reviews after stepping away. Decisions go to the task as comments. Iteration checkpoints go to a local TSV log. Ends with a cross-model review of the trail."
disable-model-invocation: true
---

# Trail

Keep one trail per task, in two places with one job each.

| What | Where |
| --- | --- |
| Decisions: a fork chosen, a root cause confirmed, a pivot or revert with its trigger, a blocker surfaced, a gate cleared | Decision comments on the task, in the shape in `../forge/references/task.md` |
| Checkpoints: one row per iteration or completed unit, with its verification result | A TSV log, `decisions.tsv` in the work dir, or `.audit/<task-slug>.tsv` when several efforts run at once |

With no task, both go in the TSV log. Never put the same entry in both places.

## The TSV log

One row per checkpoint. Cells stay single-line. Evidence is a pointer, not prose. Start a clean log from `references/decision-log-template.tsv`. Columns:

- **ts.** ISO8601 timestamp.
- **phase.** The phase or workstream.
- **decision.** What was done, one line.
- **why.** The reason in plain words.
- **evidence.** A commit SHA, a PR link, `file:line`, or an artifact, trace, or screenshot path. Never a paragraph.
- **result.** The outcome or predicate state: `tests green`, `reverted`, `PASSED`, `INCONCLUSIVE`, `open`.

```
ts	phase	decision	why	evidence	result
2026-11-05T09:02:00Z	repro	reproduced the stale unread badge in the browser	needed the bug on screen before changing code	qa-evidence/ABC-123-before.png	reproduced
2026-11-05T09:40:00Z	fix	derived the count from read markers instead of the cached value	the cache had a second writer	commit 7c21e0a	spec red then green 3 of 3
2026-11-05T10:15:00Z	fix	threw out a builder's change because its spec never failed	a spec never seen failing proves nothing	worktree reset	reverted, brief tightened
```

Append rows with `bash scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>`. It stamps `ts`, writes the header on first use, strips tabs and newlines, and quotes cells a spreadsheet would read as a formula. Write each row the way you'd tell a teammate what you did (`forge-unslop` applies).

A run is one agent conversation, including its later turns. When a run adds to a log that already has rows, its first row has phase `start`, names the `ts` range of earlier rows it did not write, and gives this run's agent id as evidence. Use phase `start` for nothing else.

The log stays out of git. Commit it only when the user needs the trail in the PR to trust a large port or migration.

## Rules

- Append-only, in both places. A wrong call gets a new row or a new comment that supersedes it. Never edit or delete history.
- Prefer evidence produced by committed scripts over one-off commands (Encode Lessons in Structure).

## Audit the trail against the transcript

Before handing back, read this run's transcript under the active workspace's `agent-transcripts/` directory (the system prompt names the path; Claude Code and Codex paths in `../forge/references/platforms.md`). Don't glob across `~/.cursor/projects/*/`, or the other hosts' transcript folders: that reads unrelated private chats. Walk this run's comments and rows against what happened:

- Every entry maps to a real decision or action.
- Each entry's evidence resolves and shows what the entry claims.
- A fork, pivot, or abandoned approach that shaped the work but isn't recorded is a gap. Add it.

Correct the trail, not the story: supersede a wrong entry with a new one.

## Cross-model review

Spawn a subagent on a different model family from the one that did the work (the Models table in `../forge/references/user-config.md`). It reads the trail and the transcript and flags what the user should look at:

- Decisions with weak or absent evidence.
- Verification claimed without proof in the transcript.
- Choices that look risky in hindsight: premature, scope-creeping, papering over a symptom.
- Gaps the user would miss on a skim.

Every reply for a run with a trail ends with an "Attention" section: `reviewed by <model>` on its own line, then each flag with a link to the comment or the row. "No flags" is a valid value.
