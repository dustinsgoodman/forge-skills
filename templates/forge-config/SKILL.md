---
name: forge-config
description: Personal overrides for forge's user config. Forge reads this before its shipped defaults. Never apply it on its own.
disable-model-invocation: true
---

# Forge config overrides

Your own values for the settings in forge's `skills/forge/references/user-config.md`, which lists every setting and its default. List only what you change. Everything left out keeps its default.

- A repo block under `### Repos` applies to that repo. `<owner>/<repo>` beats `<owner>/*`, and both beat the tables outside a block. A block may hold any setting.
- A project block under `### Task statuses` adds that project, or replaces the default with the same project key. It needs all six stage rows.
- Any other section, by its heading (such as `## Review request rules` or `## Risk checklist`), replaces the default section with the same heading, whole.

Never write a secret here. Name the environment variable that holds it.

Everything below is an example. Replace what you need and delete the rest.

## Work

| Setting | Value |
| --- | --- |
| GitHub user token | `GITHUB_PERSONAL_ACCESS_TOKEN` |

### Repos

#### `acme/*`

| Setting | Value |
| --- | --- |
| Tracker | `linear` |
| Chat service | `slack` |

#### `acme/web`

| Setting | Value |
| --- | --- |
| Commit and PR title scope | `web` |
| Start the app | `npm run dev` |
| App URL | `http://localhost:3000` |
| Test user variables | `ACME_QA_USERNAME`, `ACME_QA_PASSWORD` |
| Deploy signal | `workflow: deploy-staging` |

#### `my-login/*`

| Setting | Value |
| --- | --- |
| Tracker | `github` |

### Task statuses

#### Acme engineering (`ENG`)

| Stage | Status |
| --- | --- |
| Investigating | `Todo` |
| In Progress | `In Progress` |
| Code Review | `In Review` |
| Blocked | `Blocked` |
| Merged | `Done` |
| Won't do | `Canceled` |

## Review request rules

1. **Already requested.** The PR has a review request or a review from someone other than its author. Action: `none`.
2. **Web.** A PR in `acme/web`. Action: `chat: C0123456789`.
3. **Mine.** A PR in `my-login/*`. Action: `none`.
4. **Fallback.** Always holds. Ask the user once who should review.
