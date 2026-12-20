## Objective

<!-- What is the goal of this PR? Link the task. -->

[CHAT-0](https://tracker.example.com/t/CHAT-0)

This PR removes the legacy v1 reaction counter job and its supporting code from the monolith. The v1 counter recomputed reaction totals for every message on a five-minute cron, and it has been superseded by the v2 event-driven counter that shipped behind the `reactions_v2_counter` flag, which has been at 100% for all workspaces for three weeks. Removing the job deletes the cron registration, the `ReactionCounterV1Service`, its repository, the two SQL files it used, and its unit tests, and it removes the `reactions_v1_counter_enabled` config key. Nothing reads the v1 totals table anymore, but the table itself is left in place and will be dropped in a follow-up migration.

## Test Plan

<!-- How did you test this change? -->

### Evidence CI does not show

- Typechecks for monolith src, jest tests and apps/libs: passed locally (needed the proto codegen first).
- Lint: passed locally.
- Integration suites against the restored test DB: 151 of 152 suites passed. The one failure, `billing/invoiceRounding`, fails the same way on master (a total off by one cent), so it is not caused by this PR.
- Searched the monolith and the infra repo for any other reader of the v1 totals table or the config key: none found.

### How to test in QA

1. Open a channel in workspace 9001 with the reactions v2 flag on.
2. Add and remove a reaction on any message.
3. Confirm the count updates within a second and stays correct after a page refresh.

Traffic replay of the reactions API against QA with this branch: [report](https://tracker.example.com/r/replay-7731). Reaction add, remove, and count reads all returned 200 with correct totals over 40 requests.

## Summary

<!-- Provide a brief description of the changes. This section is also automatically filled by an AI reviewer. -->

This PR removes the legacy v1 reaction counter job and its supporting code. The v1 counter recomputed reaction totals on a five-minute cron and was superseded by the v2 event-driven counter, which has been at 100% for three weeks.

- Deletes the cron registration in `src/jobs/registry.ts`.
- Deletes `ReactionCounterV1Service`, `ReactionCounterV1Repository`, and the two SQL files under `src/reactions/v1/sql/`.
- Deletes the v1 unit tests.
- Removes the `reactions_v1_counter_enabled` config key from `config/default.json`.

## Things to know

- The v1 totals table is NOT dropped here. That is a follow-up migration.
- It is UNCONFIRMED whether any analytics dashboard reads the v1 totals table directly; the infra search found none, but dashboards live outside the repos.

- Release Agent
