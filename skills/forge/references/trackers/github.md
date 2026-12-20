# GitHub Issues

## Recognize

`https://github.com/<owner>/<repo>/issues/<n>`, `<owner>/<repo>#<n>`, or `#<n>` in the current repo. A `/pull/<n>` URL is a PR, not a task.

## Server

The `gh` CLI, signed in as the user. Write as the poster `../github-posting.md` picks. Project key: `github`, for every repo.

## Operations

| Operation | How |
| --- | --- |
| Read the task | `gh issue view <n> --repo <owner>/<repo> --json number,title,body,state,stateReason,labels,assignees,url,closedByPullRequestsReferences` |
| List statuses | Fixed: `open`, `closed as completed`, `closed as not planned`. `state` with `stateReason` gives the current one. Both closed statuses are finished. |
| Read comments | `gh api "repos/<owner>/<repo>/issues/<n>/comments?per_page=100" --paginate` |
| Post a comment | `gh issue comment <n> --repo <owner>/<repo> --body-file <file>`, which prints the permalink. No threads. |
| Set the status | `gh issue close <n> --repo <owner>/<repo> --reason completed`, or `--reason "not planned"` |
| Attach a file | Not available. Evidence files go in the PR body, and the comment links the PR. |
| Search | `gh search issues "<text>" --repo <owner>/<repo> --created <from>..<to>` |
| Read a doc | A file in the repo, or `gh api` for one in another repo |

## Notes

- The ID in titles is `[#<n>]`. An issue in another repo is `[<owner>/<repo>#<n>]`.
- Put `Closes #<n>` in the PR body when the plan has one PR, and `Refs #<n>` when it has several. With `Closes`, GitHub closes the issue at merge and the Merged move finds it already there.
- `open` covers every stage before Merged, so those moves report `already there`. The decision comments carry the stage. Forge does not move cards on a GitHub Projects board.
- Issues and comments in a public repo are public. Before the first post on one, tell the user, and keep internal names, customer data, and evidence from private systems out of every post.
