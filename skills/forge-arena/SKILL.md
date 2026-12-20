---
name: forge-arena
description: "Forge's arena. Spawn N parallel candidates at the same task, pick a base, graft the strongest parts of the losers into it. Use when one attempt at a non-trivial artifact would lock in the wrong shape."
disable-model-invocation: true
---

# Arena

Open a todo list with one entry per phase (Frame, Fan out, Cross-judge, Pick, Graft, Verify) before launching anything.

## Phase A: Frame

Every candidate gets the same prompt, so the prompt is the contract.

1. State the artifact each candidate is producing.
2. Derive the rubric: 3 to 6 concrete, gradeable criteria for success on this task. It is the picker's tool in Phase D. Candidates see only the task.
3. Pick the runners. Default: two, one on forge's judgment model and one on its second-family model, per the Models table in `../forge/references/user-config.md`. If the Task tool rejects a slug, use the closest valid slug of the same family from its error and say so. Add runners when the arena covers more than two design directions, up to the arena cap in `../forge/references/user-config.md` (default 4). More is spend: ask the user. Use the same model N times when the work is generation-bound rather than judgment-sensitive.
4. Give each candidate its own output location (a git worktree where possible, otherwise `/tmp/arena-<slug>/candidate-<n>/`), per Separate Before Serializing Shared State.
5. Write the scenario list: the scenarios every candidate will run, identical for all. Add a ledger row (`../forge/references/requirement-ledger.md`) per candidate for "built and wired" and per candidate for "scenarios run".

## Phase B: Fan out

Spawn all N subagents in one message with `run_in_background: true`, each with the task, the path to the shared grounding, its own output path, and instructions to produce the artifact and a short rationale naming the alternatives it considered and what it rejected.

Each candidate's brief says the branch must be built and wired: for code, the feature path runs end to end, not only a unit spec. A candidate left unwired is not finished.

If a candidate produces no output, proceed with N-1 and note the dropout. A candidate the user asked for by name is not a dropout: respawn it.

## Phase C: Cross-judge

After every candidate completes, spawn one readonly judge from a model family that is not yours. A lead on the judgment model gets the second-family model from `../forge/references/user-config.md`. Any other lead gets the judgment model slug. If no other-family slug runs, skip the judge, pick alone in Phase D, and say so. The judge sees the rubric and the candidates by path label, scores each criterion, and recommends a base with rationale. It runs in parallel with your own reading in Phase D.

A candidate's builder never judges or verifies its own work. Run the scenario list with a separate worker per candidate, or one fresh verifier for all of them, through `../validate-change/SKILL.md` when the scenarios need the running product. Each scenario run leaves an artifact.

## Phase D: Pick a base

### Verdict gate

A verdict is invalid until all of these hold:

- Every candidate has a built, wired branch.
- Every candidate ran the identical scenario list, with an artifact per scenario.
- A side-by-side table exists: scenarios as rows, candidates as columns, every cell `PASS` or `FAIL` with a link to its artifact.

A blank cell, a "not run" cell, or a missing branch makes the result `NO VERDICT: <reason>`. Pick no base. Keep the ledger row open and queue the worker that fills the cell the same turn. Rationale from reading the code may appear only labelled `hypothesis`. Check the table with `../forge/scripts/check-ledger.mjs` and its `--verdict` flag.

### Pick

Read every candidate end to end before picking. Score each against the rubric criterion by criterion, and compare with the judge. Agreement confirms the pick. Disagreement means one of you is biased or the rubric was ambiguous: read both rationales before deciding.

Pick the base a future maintainer can extend most easily without breaking invariants. When two feel tied, prefer the cleaner boundary or smaller API (Laziness Protocol).

## Phase E: Graft

Walk each losing candidate once more for what is worth porting into the base, usually one or two things per candidate. Fold each graft in by hand (Redesign from First Principles) so the result stays coherent under one mental model. Don't paste mechanically.

If the candidates converge on one shape, that is strong agreement: ship the consensus shape. If they wildly diverge, Phase A was under-specified. Reframe and re-run rather than averaging the divergence.

## Phase F: Verify

Verify the synthesized artifact like any other output (Prove It Works). If verification finds a problem the arena missed, either Phase A was wrong (reframe and re-run) or a candidate caught it and you missed the graft (back to Phase E).

## Outputs

One synthesized artifact, with a short synthesis note naming the base and why, or `NO VERDICT: <reason>` with the open ledger rows and no base, the verdict table, the judge's verdict or that it was skipped, each graft with its source candidate, what was rejected and why, any convergence or dropouts, and the verification result.

Principles named here are in `../forge/principles/`.
