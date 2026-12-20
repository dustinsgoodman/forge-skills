# Requirement ledger

The ledger holds every explicit ask the user made and the artifact that closes each one. A worker's sentence never closes a row. An artifact link does. `scripts/check-ledger.mjs`, in this skill's folder, checks the ledger, each report, each relay, and an arena's verdict table.

## Build it

On every user turn, before you delegate or answer, add a row for each explicit ask in the message. Keep one file across the run's turns: `.audit/<task-slug>-ledger.md` in the work dir, or `.audit/ledger.md` with no task. It stays out of git: add `.audit/` to the file `git rev-parse --git-path info/exclude` names. Rows are never deleted or reworded.

```
| id | user's words | owner | closing evidence required | status | evidence |
| --- | --- | --- | --- | --- | --- |
| R1 | "build A and B and verify both" | worker | A: wired branch, scenario run | open | |
```

- **id.** `R1`, `R2`, in order.
- **User's words.** Quote the user's exact words in straight quotes. Never paraphrase.
- **Both, all, each, every.** One row per X. "Build A and B and verify both" is four rows: A built and wired, B built and wired, A verified, B verified. Each row repeats the quote and names its X in the closing evidence cell.
- **Owner.** `worker`, `lead` (you), or `user`. `user` only for scope, spend, a merge, or outside communication.
- **Closing evidence required.** The artifact that would show the row done, named before any work starts: a commit or PR link, a `validate-change` run key and evidence folder, a screenshot, a table.
- **Status.** `open` or `closed`. A row the user later withdraws becomes `withdrawn`, with their words in the evidence cell.
- **Evidence.** The artifact link. Empty while open.
- **Stored preferences.** Each preference that applies to the turn (User Rules, the user's `forge-config`, `rules/verification.mdc`) becomes a row, with the preference's words as the user's words. "Verification is not optional" is a row that only a `validate-change` report closes.

## Close and reopen

- Only an artifact link in the evidence cell closes a row.
- A worker's "not run", "blocked", "can't", "needs your decision", or "not wired" keeps the row open. The same turn, queue a worker action for it: a fresh worker with the row and the blocker, or `forge-figure-it-out` when a tool, environment, or test user is missing (Blocked by setup in `../SKILL.md`, Autonomy).
- Never offer an open row as optional, a follow-up, or a later step.
- Never move the task to Code Review, while a row is open.

## Kickoff template

The ledger comes first in every kickoff and worker message, right after the "Read ... in full first" line, then the goal. Paste it verbatim.

```
Ledger (open rows are yours to close):
<ledger, verbatim>

Rows you own: <ids>. Close each with the artifact in its "closing evidence required" cell.
Not run is not an acceptable final state for any row. If you cannot run it, report the exact blocker and the step you tried to remove it, then keep going. If out of budget, say which row is open and stop with status OPEN, not DONE.
Report one line per row: id, PASS, FAIL, or OPEN, and its artifact link. Last line: `Status: DONE`, or `Status: OPEN <ids>`.
```

A report for an open row never says "Still open: decide whether to build X", "want me to ...", or "tell me if you want a fresh run". Those hand the row back to the lead, who owns it.

## Relay gate

Before you relay a worker's report to the user, scan it for `not run`, `not wired`, `not tested`, `no verdict`, `did not`, and `blocked`. For each hit find its ledger row. A row still open goes back to the worker, or to a new one, the same turn. Ask the user only for scope, spend, a merge, or outside communication. `node scripts/check-ledger.mjs <ledger> --relay <report>` lists the hits.

## Report gate

Before any message that reports a result (a final reply, a status update, a handoff), print the ledger in it. When a row is open, the message opens with `OPEN:` and the open rows, before any outcome. The only line above it is a `**Status not moved:**` line. Never offer an open row as optional. `node scripts/check-ledger.mjs <ledger> --report <draft>` checks the draft.

## Preference check

Before you send a draft that reports verification, compare it with the ledger's preference rows and with the stored preferences. A verification claim needs a closed row whose evidence is the report. "Not run" against a preference row that requires the run is an open row, so the draft opens with `OPEN:`.
