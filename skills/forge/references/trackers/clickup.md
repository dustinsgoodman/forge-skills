# ClickUp

## Recognize

`https://app.clickup.com/t/<id>` or `/t/<workspace>/<custom ID>`. Custom IDs look like `ABC-123`.

## Server

The connected ClickUp MCP server. Project key: the task's list ID (`list.id`), so each list has its own status block.

## Operations

| Operation | How |
| --- | --- |
| Read the task | `clickup_get_task` with `task_id`, `expand_statuses: true`, and `include: ["description", "attachments", "custom_fields", "git_links", "linked_tasks", "subtasks"]`. Use the task's own custom ID in titles. |
| List statuses | `available_statuses` from the same call. Types `done` and `closed` are finished; `open` and `unstarted` are not started. |
| Read comments | `clickup_get_task_comments`, paged with `start` and `start_id` to the end, then `clickup_get_threaded_comments` for each comment with replies |
| Post a comment | `clickup_create_comment` with `entity_type: "task"`, `entity_id: <task ID>`. `reply_to_id` replies in a thread. |
| Set the status | `clickup_update_task` with `task_id` and `status` |
| Attach a file | `clickup_request_attachment_upload` with `task_id` and `file_name`, then upload as its answer says. Files go on the task, never on a comment, so the comment links each one. |
| Search | `clickup_search` |
| Read a doc | `clickup_get_document_pages` |

## Notes

- Download a task's attachment with `clickup_download_task_attachment`.
- ClickUp's chat is a chat service, in `../chat.md`.
