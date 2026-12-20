---
name: forge-swarm
description: "Forge's swarm. Fan out N parallel workers, drain them, and return one report. Use for parallel coverage, races, gauntlets, and exploration."
disable-model-invocation: true
---

# Swarm

## Start

Open a todo list with one entry per phase before launching anything.

1. Frame
2. Fan out
3. Aggregate
4. Report

## Phase A: Frame

1. State the done predicate and the artifact or report the swarm must return.
2. Choose the shape. Partition into slices, race N workers on identical briefs, or mix both. For a race or mixed shape, declare `first pass`, `rank all`, or `best-of` before spawning.
3. Size it. Up to the swarm cap in `../forge/references/user-config.md` (default 5) without asking. More is spend: ask the user first.
4. Workers use forge's worker model, per the Models table in `../forge/references/user-config.md`. For a model race, name each arm's model up front. If the Task tool rejects a slug, use the closest valid slug of the same family from its error and say so.
5. Give each worker its own writable output when it writes. When workers verify or measure commits, each brief names the exact SHAs. A measurement brief also names the method (sample count, what one sample is, order). The worker records both in its result.

## Phase B: Fan out

Spawn all N workers in one message with `subagent_type: generalPurpose`, `run_in_background: true`, and the model from step 4 (Claude Code and Codex names in `../forge/references/platforms.md`). Workers run where you run. Use `environment: "cloud"` only when each worker needs its own machine (its own dev server or its own service), and pass `cloud_base_branch` when it must start from a pushed branch.

Every brief stands alone: the goal, the scope, the exact slice or race arm, how to verify, and what to report. Reports use `PASS`, `ISSUES`, or `BLOCKED` with evidence. A worker that can prove a defect reports `ISSUES` and lists every issue it can prove, not only the first.

Two workers never log in as the same test user. A worker that needs a session uses the saved session per `validate-change` and never logs in again.

If a worker drops out, proceed with N-1 and note it.

## Phase C: Aggregate

Read the terminal results. Drop a result that does not record the SHAs and method its brief names, and respawn that worker once. After a second miss, record a gap. A gap does not count as a pass. For coverage, every required slice needs a result. For a race, apply the selection rule declared up front. Do not paste raw worker dumps.

## Phase D: Report

Return one consolidated report with a result table, issue one-liners, gaps or dropouts, and the race rule when used.
