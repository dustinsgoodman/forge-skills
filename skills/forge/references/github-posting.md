# Posting to GitHub

Every GitHub write forge makes goes out as the user when the run can act as them, and through the built-in PR tool, as the Cursor bot, otherwise. Writes are: creating a PR, editing its title or body, marking it ready, top-level comments, review-thread replies, resolving threads, hiding comments, labels, and turning off auto-merge. Reads use plain `gh` and are not affected.

## Pick the poster

Before the first write in a run, and again for each repo the run writes to:

1. Run `gh api user --jq '[.login, .type] | @tsv'`.
2. If that fails or does not print `User`, and the variable the `GitHub user token` setting in `user-config.md` names is set, run `GH_TOKEN="$<variable>" gh api user --jq '[.login, .type] | @tsv'`.
3. The poster is **the user** when step 1 or 2 prints type `User` with a login that does not end in `[bot]`, and the same command can see the repo: `<user gh> api repos/<owner>/<repo> --jq .full_name`. `<user gh>` is the command that passed: `gh`, or `GH_TOKEN="$<variable>" gh`.
4. Otherwise the poster is **the bot**: the built-in PR tool and the built-in label tool.

`gh auth status` cannot tell the two apart: a cloud run's own `gh` shows a logged-in account `cursor` and holds a GitHub App installation token. `gh api user` can: that token fails with `Resource not accessible by integration` (HTTP 403). A fine-grained token sees only the repos it was granted, so a 404 on the repo means it cannot post there.

Say which in the reply after the first write, once per run: `Posting to GitHub as @<login>.`, or `Posting to GitHub as the Cursor bot: <why the user check failed>.` A local run with no user `gh` has no PR tool: tell the user what to post and where.

Never print, echo, or write the token to a file. Pass it only as `GH_TOKEN="$<variable>"` on the write itself; do not export it, because reads keep the run's own `gh`, which may see repos the token cannot.

A write as the user that fails with 401, 403, or 404 posted nothing: send it as the bot and say so. A timeout may have posted: read the PR back before you retry on either path.

## Commands

Put every body in a file and pass it with `--body-file` or `--input`, never inline in the shell command.

Comments and replies begin with the attribution prefix, per Attribution prefix on posts in `user-config.md`. A PR body has no attribution prefix, on create or edit, and neither does a title.

| Write | As the user | As the bot |
| --- | --- | --- |
| Create a PR | `<user gh> pr create --repo <owner>/<repo> --base <base> --head <branch> --title <title> --body-file <file>`, plus `--draft` for a draft | `create_pr`, with `draft` |
| Edit the title or body | `<user gh> pr edit <url> --title <title> --body-file <file>` | `update_pr` |
| Change the base | `<user gh> pr edit <url> --base <branch>` | Ask the user, unless the tool's schema takes a base |
| Mark ready | `<user gh> pr ready <url>` | `update_pr` with `draft: false` |
| Top-level comment | `<user gh> pr comment <url> --body-file <file>` | `post_comment` with `body` |
| Reply in a review thread | `<user gh> api --method POST repos/<owner>/<repo>/pulls/<number>/comments/<first comment databaseId>/replies --input <file>`, the file `{"body": "<reply>"}` | `post_comment` with `in_reply_to` |
| Resolve a thread | `<user gh> api graphql -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}' -F id=<thread id>` | `resolve_comment` |
| Hide a comment as resolved | `<user gh> api graphql -f query='mutation($id:ID!){minimizeComment(input:{subjectId:$id,classifier:RESOLVED}){minimizedComment{isMinimized}}}' -F id=<comment node_id>` | Not possible: the reply is the resolution |
| Label | `<user gh> pr edit <url> --add-label <label>` | The label tool |
| Turn off auto-merge | `<user gh> pr merge <url> --disable-auto` | Not possible: ask the user |

Thread IDs and comment `databaseId`s come from the `reviewThreads` query in `../playbooks/babysit.md`.

## Media in the PR body

Two things upload files into a PR body. The PR tool turns an absolute path under `/opt/cursor/artifacts/` into a PR attachment and rewrites the path. On a local run, `gh pr edit --attach` (gh 2.106 or newer, push access to the repo) does the same for local files; the steps for images and videos are in `../../validate-change/references/report.md`, "Update the PR". The GitHub REST and GraphQL APIs and the GitHub MCP have no upload. A body that embeds screenshots or videos, the QA evidence block in a cloud run, goes through the PR tool's `update_pr` even when the poster is the user:

- Create the PR as the user with the evidence block linking each file's URL on the task, then replace the block once with `update_pr`, embedding the files, per `../../validate-change/references/report.md` "Update the PR".
- The PR's author stays the user. Only that body edit is the bot's, in the body's edit history. The tool wraps the body in `<!-- CURSOR_AGENT_PR_BODY_BEGIN -->` and `<!-- CURSOR_AGENT_PR_BODY_END -->`, and later edits on either path change only what is between them.
- If `update_pr` refuses a PR the PR tool did not create, keep the task's links and add `Screenshots open for people signed in to <the tracker>.` to the block, and say so in the reply.

Who authors the PR changes how many approvals it needs: see `repo-facts.md`.
