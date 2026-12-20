# Report, post, clean up

The report format and status rule are in [SKILL.md](../SKILL.md#report-format). The comment and PR block templates and the Agent name are in forge's [user-config.md](../../forge/references/user-config.md) (QA evidence, Agent name).

## Evidence

Evidence is the one line that proves the result, plus the files behind it: screenshots, videos, log excerpts, and the report itself. Never paste a token, JWT, cookie, auth header, env value, or a log line that carries one. Attach a log only as an excerpt you have read line by line for secrets, never a raw HAR, trace, storage state, or full session log. Evidence goes on the task and in the PR's Test Plan.

**Run key:** `<task id>-<short sha>-<run start in UTC as YYYYMMDDTHHMMZ>`, such as `ABC-123-3f9c2ab-20261106T0544Z`. Drop the `#` from a GitHub issue's ID. Name every evidence file `<run key>-<what it shows>.<ext>`, and write the report to `<run key>-report.md`. Keep the run's files in one folder: `/opt/cursor/artifacts/qa-evidence/<run key>/` in a cloud run, `${TMPDIR:-/tmp}/qa-evidence/<run key>/` locally.

**Who posts.** Run as a forge delegate, post nothing and edit no PR: return the report, the run key, and the folder. Your parent posts them with the steps below. Run on your own, post them yourself.

## Post to the task

Use the operations in forge's [task.md](../../forge/references/task.md) and the tracker's own file. Never reach the tracker another way.

1. **Check for this run.** Read comments, to the end. A comment that contains `Run: <run key>` means this run is posted: post nothing, and use that comment's links in the PR step.
2. **Attach the files.** Read the task's attachments and skip each file whose name is already there. Attach each other file and keep its URL. Where the tracker file says attaching is not available, the files go in the PR only (Update the PR, below), and the comment's Files list links the PR.
3. **Post the comment once,** its text the QA evidence comment template: first line exactly `[🤖 <User Name> <Agent Name>] QA Evidence`, then the report, the file links, and `Run: <run key>`. Never edit an old comment. If the call errors or times out, repeat step 1 before anything else, and post again only if it finds nothing.
4. Write `Posted to the task: <task id>, run <run key>` in your final message. With no task at all, put the report there under `Not posted: no task.` If the tracker is missing, write `Not posted: <tracker> not available`; if a post fails, `Not posted: <error>`. Never guess an ID or create a task.

Before you post to a public repo or tracker, read each file and line once for internal names, customer data, and private URLs.

## Update the PR

When the change has an open PR (`gh pr list --repo <owner>/<repo> --head <branch> --state open`), put this run's evidence block in its description. Before the PR exists, Opening a PR adds the newest run's block when it creates the PR.

1. **Read the body** with `gh pr view <url> --json body`. A body the cloud PR tool wrote sits between `<!-- CURSOR_AGENT_PR_BODY_BEGIN -->` and `<!-- CURSOR_AGENT_PR_BODY_END -->`: edit and send back only what is between them. Otherwise the whole body is yours to edit.
2. **Replace the block.** Swap everything from `<!-- qa-evidence:start -->` to `<!-- qa-evidence:end -->` for this run's block, per the PR block template. With no block yet, put it at the top of the template's testing section (such as `## Test Plan`), above the reviewer steps: proof leads the Test Plan. A template with no testing section gets the `## Test Plan` section of the default structure in forge's [forge-pr-description](../../forge-pr-description/SKILL.md). Change nothing else: the rest of the body is that skill's, and this step never rewrites it. Never leave two blocks. A PR body has no attribution prefix: if its first line starts with `[🤖` or its last line is ` — <Agent Name>`, remove that text too.
3. **Make the media render on GitHub.**
   - Cloud run: cite each file by its absolute path in the run's folder, as `![<what it shows>](<path>)` or `<video src="<path>"></video>`. Only the built-in PR tool uploads them as PR attachments and rewrites the paths (forge's [github-posting.md](../../forge/references/github-posting.md), Media in the PR body).
   - Local run: upload with `gh pr edit <PR> --attach` (gh 2.106 or newer; it needs push access to the repo). Write each image into the block as `![<what it shows>](./<file>)` and attach that same file: gh swaps the path for the hosted link, so the image renders inline for reviewers with no download. A video is different: gh does not rewrite a `<video>` tag or a bare path, and appends the hosted link to the end of the body instead. Attach each video in its own `gh pr edit --body-file <body> --attach <video>` run, take the one new `https://github.com/user-attachments/assets/...` link from the body, put it alone on a line under its heading, and edit once more without `--attach`. A link alone on a line renders as a player. Only when `gh` is older than 2.106 or the upload fails, link each file's URL on the task, `[<what it shows>](<attachment URL>)`, and add `Screenshots open for people signed in to <the tracker>.` to the block. With no such URL, name the files in the block, say they are not attached, and ask the user to drag them in.
   - Never commit evidence to the repo or put it on a public host.
4. **Write it.** Cloud run with embedded files: the built-in PR tool's `update_pr` with the PR URL and the body, whoever the poster is. Otherwise, as the poster [github-posting.md](../../forge/references/github-posting.md) picks. Read the body back with `gh pr view` and confirm it holds exactly one block, with this run's key.
5. Write `PR evidence updated: <PR URL>` in your final message, or `PR evidence not updated: <reason>`.

## Clean up

Close the browsers and stop the processes this run started. Leave a dev server that was already running. Outside a throwaway cloud VM, delete the saved sessions in `${TMPDIR:-/tmp}/qa-session/`. Delete test data you created in a shared environment when the app lets you. Keep the run's evidence folder until its post and PR block are done.

## Red flags

Fix the report before posting if it has any of these:

- a "passed" row you did not watch pass
- a green E2E without a red row
- a missing required row
- a second login of any user
- a password typed into a browser tool
- any secret fragment, in the report or an attached file
- a check against production, or outside the Test environment setting
- a post through anything but the tracker the task lives in
- a second QA Evidence comment for one run key, or a second evidence block in a PR
- no task line (posted, or why not)
