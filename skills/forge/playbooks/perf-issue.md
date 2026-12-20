### Perf issue

**You own the measurement story. Plan, review, verify the numbers.** Tie every fix to a measurement. Don't read source instead of measuring.

1. Read the task per `../references/task.md` and confirm intake moved it to the Investigating stage. If it did not, run Move the status there.
2. Capture a baseline on the matching surface. Browser: a trace, or the repo's own perf scenario. Service: spans and metrics, and the query plan for a query. The Traces and profiles, Logs, metrics, and errors, and Query plans capabilities (`../references/repo-facts.md`) name the tools. Vet the baseline, and each later number, with `forge-benchmark`.
3. `forge-how` to ground hypotheses. Don't claim a perf ceiling without running it first. Try the performance mantras in order, cheapest first:
   1. Don't do it. Stop work whose result nothing uses rather than cheapening it.
   2. Do it, but don't do it again.
   3. Do it less.
   4. Do it later.
   5. Do it when they're not looking.
   6. Do it concurrently.
   7. Do it cheaper.

   When an earlier mantra meets the target, stop.
4. Plan the fix from the trace. If it crosses a function boundary, `forge-architect` first. Name the baseline number and the target in the plan's Verification, then pass the risk gate (`../references/risk-gate.md`).
5. Run Move the status to In Progress (`../references/task.md`). Delegate to a fresh builder. Review the diff. Capture a post-fix measurement the same way as the baseline. Verify each attempt before trying the next (Sequence Verifiable Units).
6. Compare the artifacts: two traces captured the same way, or the same query over both windows. Tie the delta to the diff by the functions or queries that changed. "Inconclusive" or the wrong surface is not a pass. Flag it.
7. Verify through `validate-change`, then cite the measurement in the PR and in a decision comment on the task.
8. Run **Opening a PR**.

Sustained improvement against a metric is the Hillclimb playbook, which forge has not ported yet. Say so and stop after one fix.

**Reply:** baseline number, post-fix number, delta, artifact path.
