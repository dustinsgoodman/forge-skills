### Bug fix

**You own this task. Plan, review, verify.** Delegate investigation and the fix to subagents, and stay in the lead.

Be scientific. Every shipped line traces to runtime evidence. A belt-and-suspenders change that "might help" is a hypothesis, not a fix, and it does not ship. When evidence refutes a hypothesis, revert what it motivated. The smallest change the evidence justifies ships, nothing more.

1. Read the task per `../references/task.md` and confirm intake moved it to the Investigating stage. If it did not, run Move the status there.
2. Reproduce it yourself on the surface `../../validate-change/SKILL.md` picks for the affected code, with the Drive the UI or Run the service capability (`../references/repo-facts.md`). For an E2E that used to pass, find the commit that broke it with `git bisect`. Ask the user only with a specific reason the surface cannot reach the target, after driving it as far as it goes. If it won't reproduce directly, synthesize the trigger, tighten conditions, or instrument until it fires.
3. Binary-search the cause. Form the candidate hypotheses, then rule them out until one survives. Seed them with `forge-how` over the affected subsystem and `forge-why` for regression history. Each pass, take the split that cuts the most remaining problem space, get runtime evidence, and eliminate. When program state is unclear, instrument and read it as the code runs, with the Instrument the running app capability, and read Logs, metrics, and errors for what production did. Don't guess. Confirm the surviving mechanism with runtime evidence, then post the root cause to the task as a decision comment.
4. Plan the fix. If it crosses a function boundary, `forge-architect` first. Write the plan and pass the risk gate (`../references/risk-gate.md`).
5. Run Move the status to In Progress (`../references/task.md`). Delegate the fix to a fresh builder with the brief from `../references/risk-gate.md`.
6. Write the failing test, and commit it before the fix when the bug has a cheap test path. Browser: the new E2E spec that `../../validate-change/references/frontend.md` runs red then green, plus a unit test when the cause is in one function. Anywhere else: the cheapest tier that fails for the real reason, in the pattern of the nearest tests. This is the Sequence Verifiable Units principle: the failing test first, the fix on top.
7. Verify through `validate-change` on the same surface, run by you or a fresh verifier. The original repro now passes. "Inconclusive" or the wrong surface is not a pass. Flag it. Unit tests show branch behavior, not bug absence.
8. Run **Opening a PR**.

**Reply:** what was broken, root cause, fix, how you verified it. Paste the failing-then-passing repro output verbatim.
