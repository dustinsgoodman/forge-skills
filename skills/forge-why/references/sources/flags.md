# Feature flags

## What this source contains

The flag tool (LaunchDarkly, Split, Statsig, PostHog, or a config file in the repo) holds every flag that gates the target code: its variants, its rollout state per environment, its change history, and who changed it. A flag's existence says someone wanted a way back. Its rollout history says what happened when it rolled.

## How to search it

1. Find the flags in the target code: the flag names read in the files of the code anchor.
2. Read each flag, read-only, through its server or CLI: its state per environment, rollout history, change requests with their descriptions, and the code that still reads it. For flags in a config file, git history is the rollout history.
3. Match flag changes to commits and incidents by date. A rollback a day after a ship is strong evidence.

## Common pitfalls

- **Stale flags.** A flag at 100% for months may be dead weight, not a live decision. Say which.
- **Environment drift.** Test, staging, and production can differ. Name the environment for every state you report.
- **Change requests without reasons.** An empty description is a gap, not evidence of no reason.
