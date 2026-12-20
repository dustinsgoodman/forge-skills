---
name: forge-how
description: "Forge's how skill. Use for \"how does X work\", code walkthroughs before changing something, and placement, ownership, or layering questions (\"where should this live\", \"which package owns this\"). Explains subsystem architecture, runtime flow, onboarding mental models. Use forge-why for motivation."
disable-model-invocation: true
---

# How

Explore the codebase to answer "how does X work?" questions. Produce architectural explanations at the level of a senior engineer onboarding onto a subsystem: enough to build a working mental model, not so much that it reads like annotated source code.

Every spawn is a Task subagent with `subagent_type: generalPurpose` and `readonly: true` (Claude Code and Codex names in `../forge/references/platforms.md`). Explorers use forge's explorer model and the explainer uses its judgment model (the Models table in `../forge/references/user-config.md`).

Every brief tells the subagent to read the nearest `GLOSSARY.md` and `CONTEXT.md` above the code first, and to use their terms. A question that crosses an API covers both sides, in both repos when they are separate: the caller, and the route or service it calls. If the other repo is not checked out, read it with `gh` or name the gap.

## 1. Assess complexity

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

- **Simple** (a single module, a small utility, a narrow question such as "how does function X work"): no explorers. Spawn one explainer that explores and explains in one pass, built from `references/explainer-prompt.md` without the explorer-findings section. Go to step 4.
- **Complex** (a subsystem spanning multiple files or services, a cross-cutting feature, a full architectural overview): go to step 2.

When in doubt, take the simple path.

## 2. Explore (complex only)

Decompose the question into 2 to 4 angles, each a distinct slice of the subsystem. Spawn all explorers in a single message, each with `references/explorer-prompt.md` and its angle filled in.

## 3. Synthesize (complex only)

Once all explorers have returned, spawn one explainer with `references/explainer-prompt.md` and every explorer's findings filled in.

## 4. Present

Present the explainer's output. Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it.

## Output format

The explanation uses the sections defined in `references/explainer-prompt.md`, dropping any that do not apply: Overview, Key Concepts, How It Works, Where Things Live, Gotchas.
