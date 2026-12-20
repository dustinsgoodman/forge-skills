## Plan v2 for ABC-1234: Fix reply count drift

Status: Proceeding (risk low)
Replaces v1. Changed: the count now comes from the thread store, as the builder found the list selector already caches it.

### Problem
The reply count under a chat message stays one higher after a reply is deleted. The thread store drops the reply, but the message list keeps its old count.
Reproduced: yes, by replying to a message and deleting the reply in the local frontend.

### Approach
1. The count is a number on the message, `replyCount`, and the thread store holds the replies.
2. Read the count from the thread store selector when the thread is loaded, and fall back to `replyCount` when it is not.
Forge's call: the selector already exists, so no new state is added.

### Files and areas
- `acme/web/libs/comments/thread/src/lib/reply-count.component.ts`: read the count from the selector

### Scope
- Repos: acme/web
- Base branch: main
- Ticket ID: ABC-1234
- Change kind: bug fix
- Verification surface: browser, local
- Deploy dependency: none
- Contract change: none
- UI change: meaningful: a template under libs/comments/thread changes what the count shows
- Risk: low
- Out of scope: the reply count in notifications

### PRs
One PR.

### Risks
- A thread that is not loaded shows a stale count: the fallback keeps today's behavior for it.

### Verification
- [ ] Unit test for the selector fallback. How: `npm test -- reply-count`. Pass when: the new spec passes and the run reports 0 failures.
- [ ] Browser check. How: reply to a message as the main test user, delete the reply, and take a screenshot. Pass when: the screenshot shows the count back at 0.

### Builder
Model: claude-sonnet-5-5-high, because the change is one component and one selector with a clear plan.

### Open questions
None

### Sources
The task description and its comments, and `libs/comments/thread` read on the main branch.
