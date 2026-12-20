# Is it deployed?

Use this when one PR depends on another repo's change being live in an environment, as when a frontend needs a backend route. Merged is not deployed.

## Read the signal

The Deploy signal setting in `user-config.md` says how to tell, per repo. Take its value:

| Deploy signal | How to read it |
| --- | --- |
| `auto` or `github deployments` | `gh api "repos/<owner>/<repo>/deployments?environment=<env>&per_page=30"`, then the newest status of each with `gh api repos/<owner>/<repo>/deployments/<id>/statuses --jq '.[0].state'`. Only `success` counts. `gh api repos/<owner>/<repo>/environments` lists the names. |
| `workflow: <name>` | `gh run list --repo <owner>/<repo> --workflow <name> --json headSha,conclusion,createdAt`. Only `success` counts. |
| `version: <URL>` | `curl` the URL and read the commit it reports |
| `chat: <channel ID>` | The deploy log in that channel, through `chat.md`. Read only. Find how a finished deploy reads there before you match one. |
| `on merge` | The repo deploys every merge. Confirm the deploy workflow on the merge commit succeeded. |
| `none` | There is no signal. Ask the user to say when it is live, and end the turn. |

With `auto` and no deployments for the repo, look once for a deploy workflow in `.github/workflows/`. If none fits, treat it as `none` and offer the setting for the user's `forge-config`.

## Match

1. `gh pr view <PR> --repo <owner>/<repo> --json number,mergeCommit,mergedAt`.
2. For the newest successful deploy to the environment after `mergedAt`, compare commits: `gh api repos/<owner>/<repo>/compare/<merge SHA>...<deployed SHA> --jq .status`. `ahead` or `identical` means that deploy has the change.
3. A deploy that failed or is still rolling out does not count, whatever it contains.

In a repo with several services, the deploy must be of the service the change touches.

## Wait

Set one-shot timers with `subscribe_timer` (`once: true`), named `deploy-<PR number>`, at the times in the Deploy wait setting. Without `subscribe_timer`, use the bounded check loop in `platforms.md` (Check loops), or tell the user each check time and end the turn; run the match when they come back.

If the last check finds no match, stop and tell the user: the PR, the merge time, and the last deploys you checked. The user can set a longer limit for one PR.
