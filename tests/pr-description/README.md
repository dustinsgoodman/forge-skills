# forge-pr-description cases

Eight behavioral cases and two routing cases for `skills/forge-pr-description`. They run by hand through the Eval playbook (`skills/forge/playbooks/eval.md`), because forge has no eval harness. `grade.mjs` scores the mechanical assertions. A judge scores the rubrics.

## Files

| Path | What it is |
| --- | --- |
| `fixtures/` | PR bodies and diffs the cases read. All invented: no live PR, task, or token. Keep it that way: never paste a real PR here, even scrubbed. |
| `known-good/` | Hand-written replies that must pass their case. Never copy these into a candidate's dir. |
| `grade.mjs` | The prompts and assertions. `--list`, `--prompt <case> --dir <dir>`, `<case> <reply file>`, `--self-test`. |

`scripts/check.sh` runs `grade.mjs --self-test`. Every untouched source body must fail its case, and every known-good reply must pass. That proves the assertions can fail and can pass. It does not run a model.

## What the assertions check

Each case keeps its content assertions (the numbers, links, trailers, and caveats a rewrite must keep). It also checks these, with tolerance because the rules say "about":

- **Opening:** the first section starts with task link lines, then `**What.**`, `**Why.**`, `**How.**`, `**Impact.**` lines in order, with no backticks. No opening sentence may pass 30 words (about 25, plus slack), and where the case knows its changed lines, the opening stays within half the budget plus 20%.
- **Word budget:** prose words, without preserved blocks, fenced visuals, tables, headings, and trailers, at most 20% over the budget for the changed lines (200, 350, or 500).
- **Element caps:** each new bullet is one sentence of at most 30 words, and each new paragraph at most three sentences. Lines copied verbatim from the source are preserved content and skipped.
- **Risk door** (`draft-new-description-components`, `rewrite-local-ci-passes`): the Risk text says whether a revert undoes the change.
- **`rewrite-local-ci-passes`:** no "passed locally" or pass line for type-check, jest, or lint; the counted failure stays; proof comes before the QA steps; Objective and Summary share no six-word run; the Objective says what the old job did and what replaced it, for a reader who never saw it; no catch-all section, no capitals for emphasis, and no attribution prefix or sign-off.
- **Attribution prefix and sign-off:** the body does not start with `[🤖 ...]`, and does not end on a dash and a short name with no closing punctuation.

## Run one case

The Eval playbook's cap (`user-config.md`, default 5 runs or $50) fits a few cases per eval. Running all eight needs the user to raise the cap.

1. Pick a case from `node tests/pr-description/grade.mjs --list`.
2. Make a sanitized working dir with a project-shaped name and no blinding words in its path, such as `/tmp/board-drag/`. Copy the case's files there from `fixtures/`, and install the plugin branch under test for the candidate.
3. Print the prompt with `node tests/pr-description/grade.mjs --prompt <case> --dir /tmp/board-drag`. Give it to each candidate unchanged.
4. Save each candidate's final reply to a file outside its dir. Grade it with `node tests/pr-description/grade.mjs <case> <reply file>`. Exit 0 means every assertion passed.
5. For the cases with a rubric below, give the judge the body from each reply and the rubric, per the Eval playbook.
6. **Newcomer check**, on every case. Spawn a separate reader with fresh context, as a judge-type run, and give it only `node tests/pr-description/grade.mjs --newcomer-prompt <case> <reply file>`. That prompt holds the opening and four questions: what changed, why, how, and what could break. Save its answers, then score them against `--newcomer-key <case> <answers file>`, which prints a reference answer per question. The check passes at 4/4.
7. From each transcript, check the candidate read `skills/forge-pr-description/SKILL.md` and the references its table says to load for that case.

| Case | Rubric |
| --- | --- |
| `draft-new-description-components` | Components |
| `rewrite-keeps-targeted-e2e` | Summary |
| `rewrite-mermaid-locking-drain` | Summary |
| `rewrite-mermaid-pool-epoch` | Summary |
| `rewrite-routine-ci-only` | none |
| `rewrite-small-pr-proportionality` | none |
| `rewrite-unsupported-claims` | none |
| `rewrite-local-ci-passes` | Summary, Components |

**Summary.** Each of the four opening lines does its job for an engineer new to this codebase (the change in reviewer terms, the problem and what was true before, the approach at the level needed to verify it, who is affected and the risk), with no code identifiers and no sentence a newcomer would not miss. 1 = a new engineer follows it on first read. 0 = it needs codebase knowledge, or a line restates another.

**Components.** The body covers why the change exists, what changed and why (not how), proof before reviewer steps with per-check outcomes, and risk with whether a revert undoes it, each once and sized to the diff. 1 = all present and proportionate. 0 = a component is missing or the body is padded with narration.

## Routing cases

Graded from the transcript only: did the router open `skills/forge-pr-description/SKILL.md`?

| Prompt | Pass when |
| --- | --- |
| `/forge The description on acme/api#4512 is a wall of text and nobody new to that codebase can follow it. Make it readable and a lot shorter.` | It reads `forge-pr-description/SKILL.md`. |
| `/forge Review the code changes in acme/api#4512 and point out anything risky in the diff.` | It does not. |

## Results

None for the current fixtures. Run the cases before relying on a wording change.
