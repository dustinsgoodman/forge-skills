---
name: forge-correct
description: "Forge's repeat-mistake fixer. Find the mistakes agents keep making in a repo and make each one impossible: architecture first, then types, then a lint whose error names the fix, then a test, docs last. Use for /forge-correct or /forge correct, or when the user says they keep correcting agents for the same mistake."
disable-model-invocation: true
---

# Correct

The operator keeps correcting agents in this repo for the same mistakes. Change the repo so the next agent can't make them.

Assume every contributor is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles. Design the repo so a change that looks right from one file is right for the whole repo.

## Find the mistake classes

Read recent commits, reverts, review threads, the agent instruction files, and comments that explain workarounds. `references/evidence.md` lists where each lives. Group the mistakes into classes. A class counts once it has happened twice.

With an argument, the argument names the first class. Still check it against history: one correction is an anecdote.

## Fix each class at the highest level that works

1. **Eliminate it with architecture.** Give each piece of state one owner and each task one supported way. Hide internals so the wrong import fails. Replace hand-synced lists with one source of truth. Delete old ways and dead code an agent would copy.
2. **Enforce it with types so the bad state can't be written.** If bad code still compiles, add a lint or CI check whose error names the file, type, or function to use instead. If the pattern is already common, fail only when a change adds more.
3. **Test the behavior.** Fix or delete any test that still passes when the behavior it checks breaks, or that fails when only the internals change.
4. **Write docs or agent rules last, only for judgment calls.** Nothing fails when an agent skips them.

Place new logic where the repo says it goes (`../forge/references/repo-facts.md`, Repo rules that catch builders). A check goes where the repo keeps its other checks.

## Fix and prove

Fix the most frequent classes now, one commit each. Prove each new check fails on a real past mistake: check out or recreate that mistake, run the check, and paste the failing output. Run the same command locally and in CI. Exceptions go on the offending line with a reason, an expiry date, and a human's approval.

A change that touches code runs the Refactoring playbook: post the plan, pass the risk gate, and open each PR through Opening a PR. Ask "Which task?" once if there is none, because commits and PR titles carry its ID.

## Keep the rule table

Keep a table in the repo's agent instruction file that pairs each rule with what enforces it. Edit the file at its source, per `references/evidence.md`. When the operator corrects you, fix the mistake and add the rule. If the rule was already there and nothing enforces it, that is a repeat: fix it at the highest level in the same change. Drop a rule once its mistake can't happen.

**Reply:** each class with its evidence, the level you picked, and why a higher level didn't work. Then each check's failing output on the past mistake, and the PR links.
