---
name: forge-no-comments
description: "Forge's comment pass before review. Spawn the forge comment janitor on the diff, fix accepted findings, and offer encodings for claimed constraints."
disable-model-invocation: true
---

# No comments

Spawn the comment janitor. Act on accepted findings. Defer to its fresh perspective.

## Scope

Use the caller's files or diff. Otherwise use the current diff against `origin/<base>` (`../forge/references/repo-facts.md`), including the working tree.

## Steps

1. Spawn `Task` with `subagent_type: "forge-comment-janitor"` and forge's worker model, with the scope and the absolute paths of `forge-how` and `forge-why` as the brief. If the Task tool does not list that type (cloud runs do not load personal subagents, and Codex never loads plugin subagents), use `generalPurpose` (other hosts in `../forge/references/platforms.md`) and start the brief with "Read `<absolute path of the janitor file>` and follow it as your role.", where the janitor file is `../../agents/forge-comment-janitor.md`. Do not restate its rules.
2. Inspect its report and diff. Reject application-code edits, scope escapes, deletions of an exception the prompt lists, misstated `MUST KILL` reasons, and flags that treat kept intentional code as guilty. A comment the repo's own rules require or allow (a tool-required reason on a suppression, or a constraint the code cannot show) is a keep. Reshape flags on surprises in our own code stay actionable. A keep survives only with proof it is about something we cannot change. Audit missed lint and TypeScript suppressions in scope: correctness or safety suppressions stay actionable `MUST KILL`s. Before accepting a thin `IMPORTANT` or `do not remove` kill or keep, run `forge-how` or `forge-why` on its symbol. If a kill is ambiguous, do not restore. If a keep is refuted or still ambiguous, delete it. Revert and rerun one rejected report with the failure named. Reject a second, report it open, and fail the pass.
3. Fix trivial accepted flags directly: delete a dead path, drop a parameter, use the real API. If any fix needs a shape, run `forge-architect` once for the accepted set and stop at the sketch.
4. Implement the smallest root-cause fix in scope. Remove every named workaround. If the root cause is outside the change, land the smallest in-scope fix, name the rest to the user, and leave it. Never bolt on symptom guards.
5. Constraint comments say `do not remove`, `do not change wording`, or `talk to X before changing`. Leave keeps about things we cannot change. For the rest, offer the cheapest in-scope encoding (a type, a runtime check, a test, a lint rule). If the user approved it, or the run is autonomous and the encoding is inside the change, encode then delete. Otherwise delete, and report the constraint open.
6. Report the deletion count, restored comments, reruns, any sketch, fixes, encodings offered and made, unenforced constraints, and other open work.
