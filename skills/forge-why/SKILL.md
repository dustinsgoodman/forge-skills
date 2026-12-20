---
name: forge-why
description: "Forge's why skill. Use for 'why does X work this way', 'why we picked Y', design rationale, regressions, postmortems, or data-backed thresholds. Queries git, the task tracker, team chat, observability, incidents, and feature flags in parallel, whichever are connected, then returns a cited read on decisions and tradeoffs. Use forge-how for runtime behavior."
disable-model-invocation: true
---

# Why

Investigate the motivation and intent behind code. `forge-how` answers what the code does and how it works. `forge-why` answers what forces led to its shape.

Every spawn is `generalPurpose` with `readonly: false` (agent mode; Claude Code and Codex names in `../forge/references/platforms.md`, never Codex's read-only `explorer`). **Do not use readonly mode.** It strips MCP access, which disables the MCP-backed investigators and the synthesizer's citation spot-checks. Investigators still write nothing. Investigators use forge's investigator model, and the synthesizer uses its judgment model (the Models table in `../forge/references/user-config.md`).

## Operating posture

Operate as a careful, cautious, and precise investigator. Be honest about what you know and what you infer. Read `references/epistemics.md` for the confidence framework and phrasing guide. The synthesizer must follow it.

## Step 1. Understand the target and the question

The **target** is usually a chunk of code, a pattern, a feature, or a named design decision. The **question** is usually a design rationale, a tradeoff, a motivating edge case, an external constraint, dead code, or a broad history sweep.

If the target is vague, make your best guess from the conversation (open files, recent edits, what was just discussed). State your interpretation briefly so the user can redirect, then proceed.

## Step 2. Establish the code anchor

Before spawning investigators, build the seed context inline: file paths and line ranges, key symbols, the last few commits touching the target, PR numbers from squash-merge subjects (pattern `(#1234)`), and task IDs from the titles and bodies (`[<TASK-ID>]`, `ABC-123`, `Closes #123`). Run `git blame -L <start>,<end> <file>`, `git log --follow -p -- <file>`, `git log --oneline -20 -- <file>`, and `git log -1 --format=%B <commit>`. Then pull the PR bodies and discussion for each substantive commit: `gh pr view <number> --repo <owner>/<repo> --json title,body,author,createdAt,mergedAt,labels,comments,reviews`. This anchor goes to every investigator and to the synthesizer.

## Step 3. Spawn parallel investigators

**Default to the full parallel investigation.** The goal is a complete coverage map. Document the null, don't skip the search.

List the MCPs connected in this run, then spawn one investigator per category in `references/source-playbook.md` that has its source, all in one message. Each owns exactly one source.

Each investigator's prompt is `references/investigator-prompt.md` filled in, plus:

- the category playbook from `references/sources/`
- `references/sources/incident-postmortem.md` if the target code looks defensive
- the code anchor and the original question

### What each category is best at

1. **Source control.** Always spawn. Best at implementation-time rationale captured during review.
2. **Tracker tasks and docs.** Best at the product or business forcing function, and the written design before it became code.
3. **Team chat.** Best at deliberation that never reached a doc or a ticket.
4. **Observability and errors.** Best at the runtime reality (timeouts, error rates, slow spans, exceptions) that motivated defensive or corrective code.
5. **Feature flags.** Best at rollout history: what shipped behind a flag, what got rolled back, and when.

### When to skip an investigator

Only with an explicit, written justification that goes in Sources Consulted. Two valid reasons:

- **The source is not connected in this run.** Flag it as a gap: "Chat skipped. No chat server is connected, so the conversational record was not searched."
- **The source is provably irrelevant.** A high bar: "Feature flags skipped. The target is a build script that reads no flag."

If the target is a single commit whose PR body holds the complete answer, you may answer inline only after confirming every other search would be redundant. Say so. This should be rare.

## Step 4. Synthesize

Spawn one synthesizer with:

1. The investigator findings, including null results and skipped categories with their reasons
2. The code anchor
3. The original question
4. `references/epistemics.md`
5. `references/synthesizer-prompt.md`

## Step 5. Present

Present the synthesizer's output. You may lightly edit for clarity, but **do not rewrite the confidence language**.

## Output format

The structure is the one in `references/synthesizer-prompt.md`: The Question, The Code in Question, What We Found, What We Can Reasonably Infer, Competing Hypotheses, What We Don't Know, Sources Consulted, Confidence Summary. Keep Sources Consulted as one line per investigator, including the ones that returned nothing or were skipped, with the reason.

If the question precedes a change to this code, end with a Preserve / Change / Avoid / Risk constraint set for planning the change.

## Common failure modes

- **Recency bias.** Assuming the most recent commit is authoritative. The current shape is often the accretion of many earlier decisions. Trace back.
- **Squash-merge blindness.** A squash commit hides the branch's history. The PR's commits and review threads hold the steps.
