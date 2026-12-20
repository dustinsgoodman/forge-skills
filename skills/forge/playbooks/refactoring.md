### Refactoring

**You own the contract. The structure changes. The behavior does not.** Distinct from Feature, which adds behavior, and Bug fix, which corrects it.

If the cleanup reveals a missing feature or a real bug, split it out and ship the structural change first against the pinned contract. A redesign is allowed, but name it and route to Feature. Large or cross-cutting structural work belongs to `forge-figure-it-out`. This playbook is the focused-to-medium change.

1. Read the task per `../references/task.md` and confirm intake moved it to the Investigating stage. If it did not, run Move the status there.
2. Pin the behavior contract first. Run `forge-how` over the affected subsystem to learn the contract, then pin current behavior before any structure moves: the existing E2E specs for the touched areas, a characterization test, a snapshot, or an equivalence harness. If the area has no coverage, write the pin before touching structure. Type check and lint are not a pin.
3. Name the structure the code is missing per Model the Domain. Boring code stays when the shape is already clear and local. The reshape must delete branches or invalid states, not add indirection.
4. Name the target shape: the module layout, types, and call graph as if built today (Foundational Thinking, Redesign from First Principles). If the target crosses a function boundary, run `forge-architect` first.
5. Write the plan and pass the risk gate (`../references/risk-gate.md`). Name the pin under Verification.
6. Run Move the status to In Progress (`../references/task.md`). Subtract before you add: delete dead code, collapse one-caller wrappers, drop redundant validators, and remove orphan references before introducing the new shape. The smallest change that reaches the target ships (Laziness Protocol). A speculative cleanup that "might help" gets reverted.
7. Move in small behavior-preserving steps, each keeping the pin green. For API reshapes, migrate every caller and delete the old API in the same wave (Migrate Callers Then Delete Legacy APIs). No compatibility shims, no parallel old and new paths. Spot-check every rename against the files: renames miss usages in strings, prose, and back-references. Delegate mechanical edits to a fresh builder with the brief from `../references/risk-gate.md`.
8. Prove behavior is unchanged on the real artifact (Prove It Works): the pin, run through `validate-change`. For larger reshapes, add an equivalence check: a script that diffs old and new outputs, or a recorded baseline replayed against the new code.
9. Confirm the change is worth keeping. The success measure is reduced reader load (Minimize Reader Load). If the diff does not lower reader load somewhere, revert it and post that decision to the task.
10. Order the commits: a subtraction commit, then the reshape, then any follow-on cleanup, each green. Run **Opening a PR**.

**Reply:** the structure that changed, the pin you held it against, the equivalence proof, the reader-load delta, what shipped and what got reverted. No new behavior.
