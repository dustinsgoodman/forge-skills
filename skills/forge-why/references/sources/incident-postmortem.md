# Incident and postmortem context

- **The incident tool** (incident.io, PagerDuty, Rootly, or a postmortem folder): search incidents and their postmortems around the dates the target code was added, by service name, error string, or feature name. Read the follow-up actions: defensive code is often one of them.
- **Chat**: search the incident channels (`#incident-*`, `#sev-*`) around the same dates.
- **The tracker**: tasks tagged as incident follow-ups or postmortem actions that a commit names.
- **Git**: commits with messages like "fix for incident", "add defensive check", "revert" followed by "re-apply with..." are strong signals.
