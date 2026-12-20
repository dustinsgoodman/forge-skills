### Shipping

**You own what lands. Confirm the verdict still covers the head, land it, then close out the task.** Shipping runs only when the user says "merge it", "land it", "ship it", or "merge when ready" about a PR. Babysit's merge-ready report is not that request.

1. **Take a fresh Babysit snapshot.** Every merge-ready condition in `babysit.md` must hold on it. If one fails, go back to Babysit. With visual diffs on, that includes `Meticulous Tests` on the head: a pending check goes back to Babysit's pre-merge pass, never to a run started from here.
2. **Confirm the verdict covers the head.** The newest `QA Evidence` comment with a `PASSED` report on the task names the short SHA it ran on, on the report's Surface line. With the `local` tracker, read it from the task file. If the head moved since, read each commit after it with `git rev-list --parents <verdict sha>..HEAD`. When every one is a merge whose second parent is on `origin/<base>` (`git merge-base --is-ancestor <second parent> origin/<base>`) and `git show --remerge-diff <merge>` prints no conflict edits, the verdict stands. Any other commit gets a fresh `validate-change` run before the merge.
3. **Land it.**
   - Cloud run: do not merge. Send the user the ready-to-merge message from `babysit.md`, and keep the PR subscription so the merged event wakes you. If auto-merge is on while a clean-up item is still open, tell the user to turn it off.
   - Local run: if `autoMergeRequest` is already set, wait for the merged event. Otherwise merge the head you just checked, by the repo's Merge fact (`../references/repo-facts.md`). With a merge queue: `gh pr merge <url> --auto --match-head-commit <headRefOid>`, with no method flag, because the queue picks the method, and a one-shot queue check 60 minutes out. With no queue: the same command with `--squash` in place of `--auto`, or the one method the repo allows.
   - Never merge with `--admin`, a direct REST merge, or a method the repo does not use. Never delete a branch another PR or worktree uses.
4. **Read the result back.** `gh pr view <url> --json state,mergedAt,mergeCommit`. A queued PR or a requested auto-merge is not a merge. If the PR left the queue unmerged, read why. A queue failure counts toward the three-failure stop rule.
5. **After merge.**
   1. Unsubscribe everything for this PR, timers included.
   2. If a PR is stacked on this one, run step 4 of "Stacked PR" in `opening-a-pr.md` on it. If the plan names a PR in this repo that opens after this one, open it now. If a draft waits on this PR, run `../references/deploy-check.md`, then step 4 of "PR waiting on a deploy" in `opening-a-pr.md`.
   3. When every PR the plan names has merged, run Move the status to Merged (`../references/task.md`).
   4. Post the internal update on the task with `task-update`: what changed, the merged PR links, who approved, and links to the evidence. No customer email unless the user asked for one in this chat.
   5. Tell the user in one or two sentences, with the PR and task links.

**Reply:** what landed and how you confirmed it, the verdict and its SHA, the task's new status, and what the plan has left.
