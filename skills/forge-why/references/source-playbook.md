# Source playbooks

`forge-why` spawns one investigator per evidence category that is available in this run, each reading one playbook below.

| Category | Playbook | Where the evidence lives |
|---|---|---|
| Source control history | [`code-archaeology.md`](./sources/code-archaeology.md) | git and `gh`, in every repo the code anchor names |
| Tasks and docs | [`tracker.md`](./sources/tracker.md) | The tracker `../../forge/references/task.md` picks for the repo |
| Team chat | [`chat.md`](./sources/chat.md) | Any connected chat server. Reading needs no Chat service setting. |
| Observability and errors | [`observability.md`](./sources/observability.md) | The connected logs, metrics, or error-tracking server or CLI |
| Feature flags | [`flags.md`](./sources/flags.md) | The flag tool, or the flag config in the repo |

Cross-cutting:

- [`incident-postmortem.md`](./sources/incident-postmortem.md). Add this when the target code looks defensive (null checks, retry, timeout, rate limit, feature flag, OOM handler).
