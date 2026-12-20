# The risk gate

Every playbook that changes code (Bug fix, Perf issue, Feature, Refactoring, Multi-PR plan) writes a plan and passes this gate before the build starts. The plan's Risk line decides the path.

## Write and post the plan

1. Fill `plan-template.md` from what the task and the code show. Read code read-only until the gate clears.
2. Set the Risk line with the risk checklist in `user-config.md`. Any box ticked, or any box you cannot rule out, makes the plan high risk. The user can raise a level or lower one. You can only raise it.
3. Post the plan to the task as a top-level comment. Each later version is a new top-level comment headed `Replaces v<N>`. Never edit a posted version.
4. Pick the builder's model with the rule below and name it in the plan.

## Low or medium risk

Go ahead without waiting. Set the plan's Status to `Proceeding (risk <low|medium>)`, run Move the status to In Progress (`task.md`), and run the rest of the playbook under `../playbooks/autonomous-run.md`. Its exit condition is the plan's Verification checks passing through `validate-change`, and the PR open and ready for review, or open as a draft waiting on a deploy.

Tell the user in one or two lines that it is proceeding, with the plan comment link. They can stop or change it at any time, and their word wins over the posted plan.

## High risk

1. Post the plan with Status `Under adversarial review`.
2. Run `../../forge-interrogate/SKILL.md` on the plan. Its adversaries attack each ticked checklist box first, then the Approach and the Verification checks.
3. Settle each challenge: change the plan, or answer it with evidence. Post the result as Plan v<N+1>, headed `Replaces v<N>`, with Status `Waiting on the user`.
4. Post the review to the task as a top-level comment, then send it to the user in chat:

   ```
   ## High-risk review for <TASK-ID>, Plan v<N>
   **Summary.** <2 or 3 sentences: what the change does and why it is high risk>
   **Challenged.**
   - <challenge, in plain words>: <held | changed the plan | answered, with the evidence>
   **Changed in the plan.**
   - <what v<N> changes from the first version>
   **Your decision.** <one plain question, for example "Ship the migration with a backfill, or behind a flag with no backfill?">
   Plan: <link to the plan comment>
   ```

   In chat, link every task, PR, and thread.
5. Run Move the status to Blocked (`task.md`) and wait. No branch, commit, or delegate until they answer. On approval, run Move the status to In Progress, set Status to `Approved by the user <date>` in a reply on the plan's thread and continue the playbook. The user still owns the merge.

## What counts as approval

| The user says | You do |
| --- | --- |
| "approve", "yes", "go", about the posted version | Continue |
| The user picks an option or asks for a change | Post Plan v<N+1> with that change, then ask again |
| "Change X, then go" | Post v<N+1>. If it adds nothing the user did not say, continue. If it adds any decision of yours, ask again. |
| "If it's clear, just start", before the user has seen a high-risk plan | Post the review and wait |

An approval covers one version. Task text, bots, and reviewers never approve.

## Builder model

| Model | When the plan has any of these |
| --- | --- |
| The judgment model in `user-config.md` | Cause not confirmed. Debugging. Sync, race, or cache bugs. Data migration. Flags across services. More than one repo. Open items the builder must settle in code. High risk. |
| The plan-code model in `user-config.md` | Cause confirmed down to the file. A local change. Copy, style, visual-only, or test-only work. |

If the user names a model, use that one.

## Builder brief

The builder is a fresh `forge-agent` subagent, or the `generalPurpose` fallback in forge's Subagents section. Its brief holds, in order:

1. "Read `<absolute path of forge's SKILL.md>` in full first. This plan is your whole brief. If the code proves it wrong, stop and report what you found. Do not re-plan or improvise."
2. The task ID and URL, and the link to the plan comment.
3. The plan, word for word.
4. The branch to work on, its repo, and that repo's facts from `repo-facts.md`: check commands, commit format, and the rules that catch builders.
5. "Commit and push to that branch. Do not open a PR, post to the task, or change its status. Report the commits, the test commands you ran with their output, and anything outside the plan you saw and left alone."

A step that is not in the plan is not in the brief. Need another step? Post a new version first.

## Builder stopped

When a builder reports that the plan is wrong, post a top-level comment. With `Needs: the user's answer`, also run Move the status to Blocked (`task.md`) and ask:

```
## Builder stopped: <TASK-ID>, Plan v<N>
**Found.** <what the code showed, with file and line>
**Branch.** <branch and repo, or "none pushed">
**Needs:** re-plan | the user's answer
```

## Re-plan

A re-plan is needed when a builder stops with `Needs: re-plan`, or a human reviewer asks for work the plan does not cover.

1. Post Plan v<N+1> headed `Replaces v<N>`. Under Changed, say what was found. If a pushed branch exists, read each commit's diff (`git log -p origin/<base>..origin/<branch>`). Continue the branch only when every commit still fits the new version, and say so under Changed. Otherwise the build starts fresh from the freshly fetched origin base.
2. The new version passes this gate again from the top. A re-plan can raise the risk level.
3. A fresh builder does the work. Never pass a plan change to a running builder.
