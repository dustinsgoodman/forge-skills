---
name: forge-figure-it-out
description: "Forge's fallback. Design an auditable playbook when no narrower one fits: a large migration, an ambitious multi-part change, or work the user reviews after stepping away. Scales rigor to the task, runs a hypothesis loop, and keeps a decision trail on the task."
disable-model-invocation: true
---

# Figure it out

When the task matches no playbook, design one. The deliverable before any code is the workflow itself: a sequence of phases that scales rigor to the task, runs the scientific method, and leaves a decision trail the user can audit after stepping away.

## Start

Open a todo list whose first item is to read the Principles section of `../forge/SKILL.md`. Then add the phases below as todos. If there is a task, read it per `../forge/references/task.md` and confirm intake moved it to the Investigating stage. If it did not, run Move the status there.

Routed here from a blocker (a missing tool, environment, or second test user, per Blocked by setup in `../forge/SKILL.md`): the blocked ledger row (`../forge/references/requirement-ledger.md`) is Phase A's predicate, and the first unit removes the blocker. Launch the environment that has the tool or user, or build the tool, rather than hand it back.

## Phase A: Frame

Ground first, then commit. Don't start the run until you can state:

- The definition of done as a falsifiable predicate (Prove It Works).
- Scope, quantified: rough units, the repos and services touched, and the blockers grounding surfaced.
- The rigor level, biased high. One-way doors and high blast radius get more. Reversible low-stakes steps get less. Rigor is gates and artifacts, not "try harder".

## Phase B: Design the workflow

Decompose into atomic, independently landable units. Sequence the riskiest unknown first. Scaffold and verification come before features (Foundational Thinking).

- Build the verification harness before the work, with the baseline captured from the pre-change state, so the check reads as "old value against new value".
- For one-way-door design decisions, run `forge-architect`. Skip it for mechanical work whose shape is already concrete (Laziness Protocol).
- Decide what fans out. Parallelize only across seams, and give each worker its own worktree or branch (Separate Before Serializing Shared State). Don't over-fan.
- Cut the work into PRs per `../forge/playbooks/multi-pr-plan.md`: no stacks.
- Write the designed phase list into the plan's Approach (`../forge/references/plan-template.md`) and pass the risk gate (`../forge/references/risk-gate.md`). That plan is what the user reviews.

Then execute the design. Add its steps to the todo list between the Phase C and Phase D entries. Run each under the Phase C loop, and record the trail as each step lands.

## Phase C: Run the loop

Each unit is an experiment. State the hypothesis, make the smallest change, measure against the predicate on the real artifact, keep it if it advanced, revert it if it didn't (Sequence Verifiable Units).

- Verify by inspecting the artifact, never a self-report. When something passes too easily, suspect the observation method before the system.
- Pair delegated work with a judge. If a worker games the gate, reset and harden the contract. If the gate itself is wrong, fix the gate in its own change rather than routing around it.
- A verdict is VERIFIED, NOT VERIFIED, or INCONCLUSIVE. Inconclusive is not a pass. Don't hide a negative. A unit that ends INCONCLUSIVE or blocked keeps its ledger row open and goes round the loop again.

## Phase D: Keep the trail

Record the run with `forge-trail`. For work this large, commit the TSV log with the PR so a reviewer can read it.

## Phase E: Verify and hand back

Check the whole against the Phase A predicate on the real product through `validate-change`, not only the harness. Encode any recurring correction as a gate, a lint rule, a check, or a script (Encode Lessons in Structure). Then run Opening a PR for each unit that ships.

**Reply:** with a ledger row open, start with `OPEN:` and the rows. Then the playbook you designed, the rigor level and why, the trail's links, what's verified against the predicate, and what's still open.
