### Opening a PR

Invoked at the end of every playbook that ships code. The rules in `../references/repo-facts.md` (branches, commits, hooks) apply throughout.

**Branch.** Work from a branch cut from a freshly fetched origin base, in its own git worktree when other work shares the checkout. Delegates inherit it. Two builders on one branch each get their own worktree, or `git fetch && git reset --hard origin/<branch>` between them. A dirty branch with unrelated work: save a patch, cut a fresh worktree, apply.

**Before the PR.** Run these on the diff against `origin/<base>`, in order, and fix what they find inside the change:

1. The free checks: the hook's checks, then every project you touched: its whole test target, the repo's spec type check, and lint (Before every push in `../references/repo-facts.md`). A focused test is not enough, and neither is the app type check: CI runs the whole target and the spec type check. Judge each by its exit code.
2. The Cleanup pass capability (`../references/repo-facts.md`).
3. `forge-no-comments`.
4. The repo rules that catch builders (`../references/repo-facts.md`), CODEOWNERS included. On a diff with a UI, check the plan's UI change line against `../references/meticulous.md`. Start no visual diff run here.
5. Contract check, when the plan's Contract change is not none: read both sides and confirm the consumer handles every status, error code, and field the provider can send, including the old shape during rollout.
6. Test grade: each changed behavior has a test that fails without it. Add what is missing before review.
7. A paid or multi-agent code review only when the plan is high risk. The user's approval of a high-risk plan covers that spend.
8. A `PASSED` `validate-change` report on the current head, posted to the task as its `QA Evidence` comment. No report, no PR. The repo's own CI checks (visual diffs, smoke tests, accessibility scans) add to this report and never replace it. A `FAILED` report goes back to the build, within validate-change's stop rules. An `INCOMPLETE` report goes to the user with the rows that did not run and why, and Move the status to Blocked while you wait. The user decides. The one exception is a PR waiting on a deploy (below).

**Commits.** Commit liberally while building, in the order that tells the story, each one building on its own. Amend only a commit that is not pushed yet; after that, a fix is a new commit. Each commit message follows the format in `../references/repo-facts.md` and its body says why.

**Title and body.** Write both with `../../forge-pr-description/SKILL.md`, in its Opening a PR mode. Its Test Plan leads with the newest validate-change run's evidence block, built as `../../validate-change/references/report.md` "Update the PR" says. Never `gh pr create --fill`.

**Create it** as the poster `../references/github-posting.md` picks, with the base from `../references/repo-facts.md`. That file also says how the evidence block's screenshots reach the body. Open the PR ready for review. The one exception is a PR waiting on a deploy, which opens as a draft (below). Read the PR back with `gh pr view` before you report its state.

**One PR per change.** A PR targets its repo's base branch unless it is stacked. Changes that do not need each other get separate PRs off the base branch.

**Stacked PR.** A change that needs another open PR's code in the same repo may open before that PR, its parent, merges. Stack it when its review should not wait. Otherwise put both changes in one PR, or open the second after the first merges.

1. Cut the branch from the parent's branch, and create the PR with `--base <parent's branch>`. Link the parent in the body. Until the parent merges, `<base>` in forge's commands means the parent's branch.
2. It goes through review like any PR, but it is never merge-ready and gets no auto-merge while its base is the parent's branch: that merge would land in the parent, past the base branch's rules. Checks that run only for the base branch are "not run" until step 4. When every other merge-ready condition holds, report `Waiting on its parent: <parent PR link>`.
3. When the parent's branch gets a push, merge `origin/<parent's branch>` into this one.
4. When the parent merges, change this PR's base to the repo's base branch (`../references/github-posting.md`) before anyone deletes the parent's branch, and read `baseRefName` back. Then bring it up to date:
   1. Fetch and merge `origin/<base>`. A squash-merged parent arrives as one commit that duplicates the parent commits already on this branch, so git reports conflicts or doubled changes in the parent's files. Resolve each to the base's version of the parent's lines, keeping only this PR's own edits on top.
   2. `git diff origin/<base>...HEAD` must show only this PR's changes.
   3. Rerun the checks and the conflict-marker grep, push, and run a fresh `validate-change`.
5. If the parent closes without merging, stop and tell the user.

Stacks land from the bottom up. The user's call to merge covers the PRs they name.

**PR waiting on a deploy.** When the plan's Deploy dependency is not none and that change is not deployed yet, as when a frontend needs a backend route, this PR opens as a draft. It stays a draft until the change is live in the environment this PR is proven against, and verified, per `../../validate-change/references/frontend.md`.

1. Open it once the PR it waits on is open, with a validate-change report on this head whose only rows not passed are "not run: needs <the change> deployed". Any other failed or not-run row is handled as in step 8 above. Create it as a draft (`../references/github-posting.md`). Link the other PR in the body.
2. Leave the task in the In Progress stage. Post a decision comment with both PR links. Start no Babysit on the draft.
3. The other PR goes through Babysit and Shipping. After it merges, Shipping runs `../references/deploy-check.md`.
4. When the change is deployed, run `validate-change` on this head again, against it. Its report step posts a new `QA Evidence` comment and replaces the PR's evidence block. `PASSED` (the green E2E included): mark the PR ready (`../references/github-posting.md`), then continue with "After it is ready". `FAILED`: back to the build, and the PR stays a draft. `INCOMPLETE`: to the user, with Move the status to Blocked while you wait.

**After it is ready.** These run when the PR opens ready, or when a draft is marked ready.

1. Run Move the status to Code Review (`../references/task.md`).
2. Request review with `../../forge-request-review/SKILL.md`, called from Opening a PR. A `chat:` rule sends its message now, unless visual diffs are on and the plan says `UI change: meaningful`: that request waits until Babysit's initial pass is done or skipped. A `github:` rule's request waits for Babysit.
3. Post a decision comment on the task with the PR link.
4. Start Babysit in `drive` mode on the PR, unless the user said not to.

A subagent that opens a PR for you is a mistake: delegates commit and push, and you open the PR.

**Reply:** the PR link and whether it is a draft, the run key its evidence block shows, the task's new status, where the review request went, the checks that ran before the PR and their outcomes, and what Babysit is waiting on.
