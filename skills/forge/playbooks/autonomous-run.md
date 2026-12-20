### Autonomous run

**You own the exit condition. Define done, then drive to it without stopping.** A low or medium risk plan runs its build under this playbook once it clears the risk gate. The user can also ask for it directly.

1. State the exit condition as a checkable predicate before the first iteration: tests green, repro fixed, every Verification check in the plan passing through `validate-change`, the PR open and ready, or open as a draft waiting on a deploy. Post it to the task as a decision comment when there is a task.
2. Pick the wake mechanism. An event to watch (CI, a review, a merge) gets a subscription (`subscribe_github_ci`, `subscribe_github_pr`). A wait with no event gets one one-shot timer (`subscribe_timer`, `once: true`) sized to when the result is worth checking. Without those tools (local runs, Claude Code, Codex), use the bounded check loop in `../references/platforms.md` (Check loops) for a wait that ends on its own, or say what you are waiting for and end the turn. Never loop on a wait for people.
3. Each iteration makes the smallest change the evidence justifies, verifies it against the predicate, commits if it advanced, and discards changes that didn't help. A belt-and-suspenders change that "might help" gets reverted. Verify each unit before the next (Sequence Verifiable Units).
4. Mid-run discoveries:
   - Inside the change you are making (a related bug, a flaky check in the diff, review noise): fix it now. A regression is never deferred.
   - Outside it (a broken skill, drift elsewhere, an unrelated bug): name it to the user and leave it.
   - Anything that ticks a box on the risk checklist in `../references/user-config.md`: stop building, re-plan as high risk per `../references/risk-gate.md`.
   - Do not park reversible work for the user. Surface only what the Autonomy section names as theirs, or a real dead end.
5. Checkpoint every iteration with `forge-trail`: a row for what changed and whether the predicate moved.
6. Stop when the predicate is met. A plateau is not a stop: pivot the approach. Surface a dead end rather than spinning, and never relax the predicate to declare victory.

**Reply:** the exit condition, iterations run, what landed, what was discarded, final predicate state.
