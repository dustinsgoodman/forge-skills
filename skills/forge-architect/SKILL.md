---
name: forge-architect
description: "Forge's architect. Sketch types, signatures, and module structure before code, then stay in the loop while the builder fills it in. Use for 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape."
disable-model-invocation: true
---

# Architect

Sketch types, function signatures, class shapes, and module boundaries with `not implemented` bodies and pseudocode. Synthesize across multiple model perspectives, then fill in code against the chosen sketch.

## Start

Open a todo list with one entry per phase before starting.

1. Ground
2. Sketch
3. Agree
4. Implement
5. Scrap

## Phase A: Ground the problem

Build a real mental model of every system the new code touches. Run `forge-how` over the relevant subsystems. Naming a file isn't grounding. If the design redefines ownership or layering, also run `forge-why` on the existing shape so the rationale becomes a constraint, not a guess. Read the repo's rules on where new code goes and which imports are allowed (`../forge/references/repo-facts.md`, Repo rules that catch builders).

Skip Phase A only when the work is greenfield with no surrounding system to integrate.

## Phase B: Sketch

Run `forge-arena` with the design-sketch task and the Phase A grounding. Pass `references/runner-prompt.md` as each runner's prompt, with this file's absolute path. Runners default to forge's judgment model and its second-family model.

Design it twice. Require at least two structurally distinct candidates before synthesis, even when the first looks sufficient (Exhaust the Design Space). Whole-shape alternatives, not point fixes inside one shape.

Screen every candidate against `references/design-red-flags.md` before synthesis. Assume the next contributor is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles. Prefer the design where a change that looks right from one file is right for the whole repo.

Compare viable candidates on interface depth. Prefer the design that hides more complexity behind a smaller, simpler public surface.

Arena returns one synthesized design package. Its synthesis decision fills the rationale's "Synthesis decision" section.

## Phase C: Agree

The synthesized sketch goes into the plan's Approach (`../forge/references/plan-template.md`), and the plan passes the risk gate (`../forge/references/risk-gate.md`). A low or medium risk plan proceeds. A high risk plan gets `forge-interrogate` on the sketch, then the user's decision. Post the chosen design to the task as a decision comment.

The sketch can ship as its own commit, the scaffold-first mode of Foundational Thinking. Planned and scoped breakage during fill-in is fine (Outcome-Oriented Execution).

If the user or a reviewer pushes back on the shape, treat that as Phase A evidence. Re-ground and re-run Phase B before writing more code.

## Phase D: Implement against the sketch

The builder replaces `not implemented` bodies with code and pseudocode with logic. The sketch is the contract. A deviation from it is a signal to surface, not friction to absorb silently. If a function needs a parameter the sketch didn't anticipate, ask whether the sketch was wrong, the requirement was missed, or the implementation is overreaching. A deviation that changes the plan is a re-plan.

## Phase E: Scrap when the architecture is wrong

If implementation keeps producing friction the sketch can't absorb, throw the sketch out. Don't bolt fixes onto a wrong design (Redesign from First Principles, Fix Root Causes).

The signal is a pattern, not single instances. Tells:

- The same shape of workaround appearing repeatedly across unrelated code.
- Multiple unrelated edge cases that all need special-case branches.
- Types that need escape hatches (`any`, casts, optional fields always set in practice) to compile.
- The "we need a lock" reflex when the sketch said the state wasn't shared.
- Callers having to know the abstraction's internal rules to use it.
- Two or more independent Phase D deviations of the same shape.

Use judgment. A few edge cases don't condemn an architecture. Complexity in the data is not complexity in the design.

When you scrap:

1. Re-run `forge-how` over what's been built.
2. Redesign as if the new constraints had been day-one assumptions.
3. Subtract before adding (Subtract Before You Add). The new sketch should be smaller than the old one before it grows.
4. Re-plan per the risk gate, then return to Phase B.

## Outputs

The caller's usage is written first and the type sketch derived from it. One file with new types and signatures for small changes. A module map plus type definitions for larger work. The rationale ships alongside, shaped per `references/rationale-template.md`, including the usage sketch and the synthesis decision.

Principles named here are in `../forge/principles/`.
