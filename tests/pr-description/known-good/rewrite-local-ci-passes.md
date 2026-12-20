````markdown
## Objective

<!-- What is the goal of this PR? Link the task. -->

[CHAT-0](https://tracker.example.com/t/CHAT-0)

**What.** The old reaction counter job is gone from the monolith.
**Why.** The old job recomputed every message's reaction totals every five minutes. An event-driven counter that updates on each reaction replaced it and has served every workspace for three weeks, so the old job only repeats its work.
**How.** This deletes the job's schedule, its code, and its config key.
**Impact.** No user-visible change, because reaction counts already come from the new counter. Low risk.

**Risk.** Low, and a revert restores the job and its config key.

**Non-obvious implications.** The old totals table stays until a follow-up migration drops it. No other reader of it turned up in the monolith or the infra repo, but analytics dashboards live outside both.

## Test Plan

<!-- How did you test this change? -->

Traffic replay of the reactions API against QA with this branch: [report](https://tracker.example.com/r/replay-7731). Reaction add, remove, and count reads all returned 200 with correct totals over 40 requests.

1. Open a channel in workspace 9001 with the reactions v2 flag on.
2. Add and remove a reaction on any message.
3. Confirm the count updates within a second and stays correct after a page refresh.

- Integration suites: 151 of 152 passed, and `billing/invoiceRounding` fails the same way on master.

## Summary

<!-- Provide a brief description of the changes. This section is also automatically filled by an AI reviewer. -->

- Deletes the cron registration in `src/jobs/registry.ts`.
- Deletes `ReactionCounterV1Service`, `ReactionCounterV1Repository`, and the two SQL files under `src/reactions/v1/sql/`.
- Deletes the v1 unit tests.
- Removes the `reactions_v1_counter_enabled` config key from `config/default.json`.
````
