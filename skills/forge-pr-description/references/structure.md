# Structure and size

## The opening

The first user-authored section starts with the task link, then four lines, each led by a bold label. A reviewer reads these and knows what the PR is before any detail.

| Line | Job |
| --- | --- |
| **What.** | The change in reviewer terms: what a user or caller sees differently. |
| **Why.** | The problem and what was true before: who hits it, and what happens if nothing changes. When the feature or area is not common knowledge, open with up to two sentences on what it is and how it works today, plus a link to its spec, design doc, or parent task when the sources hold one. Background replaces walkthrough below; it does not add to the body. |
| **How.** | The approach, at the level a reviewer needs to verify it: "the server now checks the signed-in account before the seat check". A short walkthrough in plain words is fine; code identifiers are not. |
| **Impact.** | Who or what is affected, and the risk: what could break, with the level from the Risk section ("Low risk: tests only, nothing in production"). Only what the diff or the evidence supports: a fixed leak or a speedup needs a source, or it goes to the open questions. |

There is no sentence count. The opening is the briefest version that carries the context without overwhelming the reader. After drafting it, run the deletion pass:

1. Read each opening sentence as a reviewer new to the area would. Drop any they would not miss.
2. Rewrite any sentence over about 25 words, usually by splitting it.
3. Count the opening with `wc -w`. It stays under about half the prose budget: about 100, 175, or 250 words. Past that, the detail belongs below the opening.

Put each of the four lines on its own line, not in a list. No file paths, function or type names, backticks, or codebase acronyms in these lines. Simplified is fine; wrong is not. A caveat the opening glosses over appears below it.

Invented example:

```markdown
[ABC-123](<task URL>)

**What.** Thread replies now count toward a channel's unread badge.
**Why.** Replies only marked the thread as unread, so people missed answers to their own questions.
**How.** The unread counter now listens for reply events as well as top-level messages.
**Impact.** Everyone in a channel with threads sees higher, correct badge counts. Low risk.
```

## Templates

Map the repo's template to these two shapes.

- **Summary and Test Plan.** Summary holds the opening, then the change list. Test Plan holds the evidence.
- **A goal section (Objective, Why, Context), Test Plan, and Summary.** Objective holds the task link and the opening: the goal. Summary holds the change list: the actual changes. No sentence in one restates the other. When the Summary's template comment says an AI reviewer also fills it, write it anyway, because the change list belongs there.
- **Any template.** Keep every section, in order. Leave a section untouched when its comment says only a bot fills it. A component with no matching section goes in the first user-authored section, as a short paragraph led by a bold label: **Risk.** Low: ...

## With no template

Summary, What changed, Test Plan, and Risk are always present. Drop the layers the PR does not earn.

```markdown
## Summary
[task link, then the four opening lines]

## How it works          <!-- only when a visual earns it -->

## What changed
[bullets, a table, or the visual that replaces them, anchored to real files]

## Test Plan
[proof, then how to check it, then counted results]

## Risk
[level, blast radius, one-way or two-way door]

## Non-obvious implications   <!-- only when there are any -->

[trailers and marker blocks, untouched, at the end]
```

## The word budget

Count prose words with `wc -w` on the draft after removing preserved blocks, tables, visuals (mermaid, `diff`, trees, pseudocode), headings, and trailers. Changed lines are additions plus deletions.

| Changed lines | Prose words, about |
| --- | --- |
| Under 100 | 200 |
| 100 to 1,000 | 350 |
| Over 1,000 | 500 |

- A bullet is exactly one sentence of at most about 25 words. A paragraph is at most three sentences. Split or cut anything longer.
- Count before returning, and cut until under. Cut restated facts and narration first, never a value, unit, count, or caveat. Values that are the change move into a before and after table instead of a summary ("each suite gets a unique id pair" loses the review's core).
- A race or locking fix gets no extra words. Its diagram, which the budget does not count, carries the mechanism.
- A catch-all section ("Things to know", "Notes", "Context") folds into Non-obvious implications, or goes.
- The opening's background sentences are paid for by cuts in How it works and What changed, never by cutting context a newcomer needs.

## Risk

Risk is where a dangerous change gets flagged. It holds:

- **Level and blast radius.** Low, medium, or high, and who would see a failure: "Low: test-only change, no runtime path" is complete.
- **Door.** Two-way when a revert undoes the change. One-way when it does not: a migration or backfill, deleted or rewritten data, a published API or event contract, messages or emails already sent. Lead a one-way change with **One-way:** in bold, say what makes it one-way, and how to recover.
- **Rollback,** only when it is more than a revert: a flag to turn off, a script to run, an order to follow.
