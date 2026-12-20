# Local task file

For work with no tracker. The record is one Markdown file only this machine sees.

## Recognize

The user says there is no task, the Tracker setting is `local`, or the user passes a path to a `.audit/<task-slug>-task.md` file.

## Server

None. The file is `.audit/<task-slug>-task.md` in the work dir, beside the ledger. Keep it out of git: add `.audit/` to the file `git rev-parse --git-path info/exclude` names, never to the repo's `.gitignore`. Project key: `local`.

Create it at intake:

```
# <task name>

Status: investigating

## Description
<the user's ask, in their words>

## Comments
```

## Operations

| Operation | How |
| --- | --- |
| Read the task | Read the file |
| List statuses | The statuses in the `local` block of `../user-config.md`. `merged` and `won't do` are finished. |
| Read comments | The Comments section |
| Post a comment | Append `### <ISO 8601 timestamp>`, then the text, to Comments. Write it without the prefix: nobody else reads it. Never edit an earlier one. |
| Set the status | Edit the `Status:` line |
| Attach a file | Write the file's absolute path in the comment |
| Search | `rg` over `.audit/*-task.md` |
| Read a doc | Read the file |

## Notes

- There is no task ID. Plans use the slug, as in `## Plan v1 for reply-count-drift: ...`. Commit and PR titles drop the `[<TASK-ID>]` suffix, the PR body has no task link, and the chat name has no ID.
- Nobody else can open this file. Never link it in a PR. Put what a reviewer needs in the PR body.
- A plan or review the user must decide on goes in the chat in full, not as a path.
