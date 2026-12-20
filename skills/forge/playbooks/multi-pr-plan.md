### Multi-PR plan

**You own the plan and the landing order. Each PR is one change with its own evidence.**

1. If the change is one or two files with an obvious approach, it is one PR: use the playbook that fits and say so.
2. Read the task per `../references/task.md` and confirm intake moved it to the Investigating stage. If it did not, run Move the status there.
3. Settle open questions by Prototype before you write. Ask the user only a product or preference call no run can settle.
4. Explore in subagents with explicit models (Guard the Context Window). Each returns file pointers, conventions, test commands, and entry points. No inlined dumps.
5. Fill `../references/plan-template.md`. In its PRs section, list every PR in landing order, each with its repo and its `Opens after` line. Then add one subsection per PR under Verification, headed `#### PR <n>: <what it does>`, with that PR's own checks. Prefix each line in Files and areas with its PR number. Cut PRs so each one builds, passes, and could ship alone (Sequence Verifiable Units).
   - PRs that touch disjoint files and need nothing from each other open in parallel.
   - A PR that needs another PR's code in the same repo is stacked on it, or opens after it merges (Stacked PR in `opening-a-pr.md`). A PR that needs another repo's change live opens as a draft once that PR is open, and is marked ready after the change is deployed and verified (`opening-a-pr.md`, "PR waiting on a deploy").
6. Lint the draft: `node <forge skill dir>/scripts/check-plan.mjs <plan.md>`. Fix every line it prints (Encode Lessons in Structure).
7. Pass the risk gate (`../references/risk-gate.md`) with the plan's highest-risk PR setting the level. A plan too long for one comment is split across comments in order, each headed with the plan version and its part.
8. Build each PR through its playbook's build steps, then Opening a PR and Babysit. You may build a dependent PR's branch ahead on top of its parent's. If it opens only after the parent merges, bring it up to date first, as step 4 of "Stacked PR" says.
9. Merges are the user's call, one PR at a time, through Shipping. After each merge, open whatever the plan says can open now.
10. When every PR has merged, Shipping's after-merge steps move the task to Merged.

**Reply:** the plan link, the PRs with their dependencies and landing order, what the prototypes proved and what stays unproven, and the lint output.
