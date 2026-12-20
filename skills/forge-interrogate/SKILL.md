---
name: forge-interrogate
description: "Forge's adversarial review. Use for a high-risk plan before the user decides, and for \"interrogate\", \"adversarial review\", \"multi-model review\", \"challenge this\", \"stress test this\", or \"find blind spots\". Adversaries on different model families try to break a plan or change, and only findings proven by a run survive."
disable-model-invocation: true
---

# Interrogate

Adversaries try to break a plan, a design, or a change. A finding survives only when a run proves it. Report the findings. Do not apply fixes.

## Frame

The scope is what the caller names: a posted plan version, a design sketch, or a branch. With no scope named, it is the branch diff from its merge base with `origin/<base>`, through the working tree.

State the intent in your own words: what the user is trying to achieve and what problem it solves, from the task, the plan, the commits, and the PR description. Ask the user only when the intent is unclear.

For a high-risk plan, list the ticked boxes from the risk checklist in `../forge/references/user-config.md`. Each is an attack focus.

## Fan out

Spawn three adversaries in one message, each `generalPurpose` (other hosts in `../forge/references/platforms.md`), `run_in_background: true`, on a different model family: the judgment, second-family, and third-family models in `../forge/references/user-config.md`. If a family is missing, run two and say so. Give each its own worktree, cut from the scope's branch or from `origin/<base>` for a plan, with any uncommitted changes copied in. Each gets the scope, the intent, the attack focuses, and this brief:

> Break this. Prove each finding with a run against the real code: a failing test, a repro script, or command output that shows the wrong behavior. For a plan or design, probe the current tree or build a throwaway prototype that shows the plan's step fails or its check cannot catch the failure. Attack the listed focuses first, then the approach and the verification checks. Keep repros in your own worktree. Never write to a shared environment outside your own test data, never log in as a test user again, and never post anywhere. Report each finding with a title, the exact command, the output it printed, and the output the intent requires. Leave out anything you did not run: style, naming, structure, and risks that need a future change to matter. No findings is a valid result.

## Verify

Rerun each finding's command yourself. Keep a finding when the output shows the failure and the failure breaks the intent. Drop the rest. Merge findings that share a root cause. Adversaries find different failures, so the verdict keeps every verified finding, not one adversary's list.

## Output

- **Intent**: the restatement.
- **Findings**: for each verified finding, the command, its output, how it breaks the intent, and the adversaries that found it. Say "no verified findings" when none survive.
- **Dropped**: for each adversary, the count of dropped findings and why.

For a high-risk plan, the caller turns this into the plan's next version and the High-risk review in `../forge/references/risk-gate.md`.
