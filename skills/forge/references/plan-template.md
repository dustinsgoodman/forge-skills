# Plan template

Fill every section, in this order. Post the filled plan as one top-level comment on the task. Do not add, drop, or rename sections. Write "None" when a section is empty. A plan with more than one PR adds one `#### PR <n>: <what it does>` subsection per PR under Verification, holding that PR's checks. Lint a draft with `node <forge skill dir>/scripts/check-plan.mjs <plan.md>` before you post it.

```markdown
## Plan v<N> for <TASK-ID>: <task name>

Status: <Proceeding (risk low) | Proceeding (risk medium) | Under adversarial review | Waiting on the user>
<v2 and later only: Replaces v<N-1>. Changed: <one line per change, and who asked for it or what the builder found>.>

### Problem
<What is wrong or missing, in plain words. For a bug: what the user sees, and the cause if the code or the task confirms it. Say "cause not confirmed" when it is not.>
Reproduced: <yes, how | no, because ... | not a bug>
<Only when the chat name differs from the task title: "Task title: says <title>, but the description and comments describe <what>. Check the task import.">

### Approach
<Numbered steps. Name the data shape first. Name who agreed to the approach and where (comment date or link), or "forge's call" with the reason.>

### Files and areas
- `<repo>/<path>`: <what changes here>

### Scope
- Repos: <owner/repo, one or more>
- Base branch: <each repo's base>
- Ticket ID: <the task's own ID, such as ABC-123 or #123>
- Change kind: <bug fix | visual-only bug fix | behavior change | new feature | copy-only | style-only | refactor>
- Verification surface: <browser | service | CLI | library | native | config, one or more, and the environment>
- Deploy dependency: <none | PR n opens as a draft and stays a draft until <PR or change> is deployed and validate-change passes against it>
- Contract change: <none | <status code, error code, response field, route, or event> that <the provider changes | a consumer newly reads>>
- UI change: <meaningful: <the rule that matched, with a path> | non-visual: <why> | no UI in the changed repos>
- Risk: <low | medium | high: <each risk checklist box ticked>>
- Out of scope: <what this change will not touch>

### PRs
<One PR: "One PR." Several: one line each, in landing order: `<n>. <repo>: <what it does>. Opens after: <none | PR n merges | PR n opens, stacked on PR n | PR n opens, draft until PR n is deployed>`.>

### Risks
- <risk>: <how the plan limits it>

### Verification
- [ ] <check>. How: <exact command, skill, or browser steps>. Pass when: <one observable result>.

### Builder
Model: <the slug picked by the builder model rule in risk-gate.md>, because <one line from that rule>.

### Open questions
<None | numbered questions. Each names the people or comments that disagree, or the fact that is missing.>

### Sources
<Task link, comments and replies used (dates), docs, linked PRs, and code paths read.>
```

`<TASK-ID>` is the task's own ID as its tracker writes it, or the task's slug with the `local` tracker.

**Contract change** is not none when a provider changes something a consumer reads, or a consumer starts reading something new, even if only one repo changes. A service and its frontend, a package and its users, and an event's producer and consumers all count.

**UI change** says whether a reviewer must look at screens, and which visual diff passes a PR gets where those are on. Classify it by the list in `meticulous.md`, UI change. A repo with no UI is `no UI in the changed repos`.

**Verification.** Pick the checks with `validate-change` for the plan's change kind and surface, then add the checks this task needs. A "Pass when" names one thing someone can see: a test result, a log line, a response field, or what a screenshot shows. "Works", "looks right", and "no regressions" are not pass conditions.

## Risk

Set the Risk line from the risk checklist in `user-config.md`. Any box ticked, or any box you cannot rule out, makes the plan high risk. With no box ticked, the checklist's last line decides medium or low. Both proceed under the Autonomous run playbook, per `risk-gate.md`.
