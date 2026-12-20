# Linear

## Recognize

`https://linear.app/<workspace>/issue/<ID>/...`. IDs look like `ENG-123`.

## Server

The connected Linear MCP server. Project key: the team key, the letters before the dash (`ENG`).

## Operations

Tool names as listed in public catalogs of the hosted server in December 2026. Other Linear servers differ (`update_issue`, `create_comment`). Read the connected server's tool list, and match by what a tool does when a name is missing.

| Operation | How |
| --- | --- |
| Read the task | `get_issue` with the ID, relations included |
| List statuses | `list_issue_statuses` for the issue's team. Types `completed` and `canceled` are finished; `triage`, `backlog`, and `unstarted` are not started. |
| Read comments | `list_comments` for the issue, paged to the end |
| Post a comment | `save_comment` with the issue and the body. Pass the parent comment to reply in its thread. |
| Set the status | `save_issue` with the issue's ID and the state. Without the ID it creates a new issue. |
| Attach a file | The server's attachment tool, when it lists one. Otherwise not available: evidence files go in the PR body, and the comment links the PR. |
| Search | `list_issues` with a query and a date bound |
| Read a doc | `get_document` |

## Notes

- Linear's GitHub integration can move an issue when a PR opens or merges. A move it already made reads as `already there`.
- A branch name or PR title holding the ID links the PR. Forge's title format does that.
