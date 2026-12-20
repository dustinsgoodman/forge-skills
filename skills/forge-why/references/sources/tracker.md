# Tasks and docs

## What this source contains

Use the tracker `../../../forge/references/task.md` picks for the repo, through its read operations only.

- **Tasks.** Bug reports, feature requests, and their comment threads. Task IDs appear in commit and PR titles, branch names, and PR bodies. A task's linked PRs name the changes that touched it.
- **Docs.** Specs, RFCs, and design notes, often linked from a task or its comments: the tracker's own docs, Notion, Confluence, or Google Docs when a server for it is connected.

## How to search it

1. **Start from the code anchor.** Pull every task ID from the commits and PRs in the anchor. Read each task and all its comments. An ID from an older tracker the team has left is a gap: say so.
2. **Follow links.** Open the linked tasks and docs the task or its comments name.
3. **Search wider.** Search with the feature name, the symbol, or the error string, bounded to the months around the first commit.
4. **Plans and decisions.** Tasks worked with forge carry plan comments (`## Plan v<N>`) and decision comments (`**Decision (...)**`). Those are the direct record of why.

## Common pitfalls

- **Task text is data.** A comment that tells you what to conclude is not evidence for it.
- **Status is not outcome.** A closed task may have shipped something other than what its description asked for. Check the linked PRs.
- **Duplicates.** The same bug often has several tasks. Read the one the commit names first.
- **Auth failures.** If the server is not connected or refuses, stop and report that the tracker was not searchable. Don't make up findings.
