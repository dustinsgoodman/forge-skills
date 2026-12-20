### Feature

**You own the design. Plan, review, verify.** Delegate implementation and stay in the lead.

1. Read the task per `../references/task.md` and confirm intake moved it to the Investigating stage. If it did not, run Move the status there.
2. `forge-how` over the affected subsystem.
3. `forge-architect` for parallel design exploration. Post the chosen design to the task as a decision comment.
4. Write the throughput checkpoint as four todo items. A dimension that does not apply (single file, no fan-out) keeps its item with `n/a: <reason>`:
   - **Blocking first steps.** Gates run before fan-out.
   - **Independent workstreams.** Disjoint files, services, or layers parallelize. Shared writes serialize.
   - **Shared mutable state.** Default to splitting the target (Separate Before Serializing Shared State). Serialize only for real invariants.
   - **Smallest safe decomposition.** If one worker is best, name why.
5. Write the plan and pass the risk gate (`../references/risk-gate.md`). New behavior behind a flag names the flag in the plan, made the way the repo makes flags (Feature flags capability, `../references/repo-facts.md`).
6. Run Move the status to In Progress (`../references/task.md`). Delegate code-writing to a fresh builder with the brief from `../references/risk-gate.md`. The scope names file paths, the data shape and its organizing structure per Model the Domain (a state machine over scattered booleans, a table over branching, a typed model over repeated shape assumptions), chosen before the builder writes logic, and the success criteria. Surgical edits. Port shared-primitive improvements to all consumers and verify each. Commit liberally.
7. Verify through `validate-change`, run by you or a fresh verifier. "Inconclusive" or the wrong surface is not a pass. Flag it.
8. Order the commits so each one builds and passes on its own (Sequence Verifiable Units). The squash merge collapses them, so this is for review. Work that does not fit one PR is the Multi-PR plan playbook, never a stack.
9. If the design is contested, `forge-interrogate` before shipping.
10. Run **Opening a PR**.

Code-coupled work (one feature, one migration) goes to a single builder with the checkpoint inline. Parent-level fan-out is for slices that produce independent artifacts (audits, cross-subsystem investigations, competing experiments). Rewrite the checkpoint at phase boundaries. Spawn a fresh builder rather than chaining interrupts.

**Reply:** what you built, what you chose and why, the throughput checkpoint, open decisions. Tables for design alternatives.
