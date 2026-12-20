# Jira

## Recognize

`https://<site>.atlassian.net/browse/<KEY>-<n>`, or a self-hosted `/browse/<KEY>-<n>`.

## Server

The connected Atlassian MCP server. Project key: the letters before the dash (`PROJ`). Most tools also need the site's cloud ID: take it from the server's accessible-resources tool, once per run.

## Operations

Atlassian's server has two versions with different names. Read the connected server's tool list, and match by what a tool does when a name is missing.

| Operation | How |
| --- | --- |
| Read the task | `getJiraIssue`, with description, status, links, subtasks, and attachments |
| List statuses | The transitions open to the issue now (`getTransitionsForJiraIssue` on v1), each with the status it leads to, plus the current status. Status category `done` is finished; `new` is not started. |
| Read comments | The comments on `getJiraIssue`, paged to the end |
| Post a comment | `addOrEditJiraIssueComment` with no comment ID on v2, `addCommentToJiraIssue` on v1. Never edit a posted comment. |
| Set the status | `transitionJiraIssue` with the transition that leads to the picked status |
| Attach a file | The server's attachment tool, when it lists one. Otherwise not available: evidence files go in the PR body, and the comment links the PR. |
| Search | JQL through the server's search tool, such as `searchJiraIssuesUsingJql`: `project = PROJ AND text ~ "<text>" AND created >= <date>` |
| Read a doc | The Confluence page tool, such as `getConfluencePage` |

## Notes

- A workflow may not allow a direct move from the old status to the picked one. Then List statuses does not show it: report the move as refused and name the statuses it can reach. Never walk through other statuses to get there.
- A transition can require a field. Never invent its value: report what it asks for.
- Jira does not read Markdown everywhere. Read the first comment of a run back, and if tables or links came out as raw text, post the rest in the format the tool accepts.
