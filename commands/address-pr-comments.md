---
name: address-pr-comments
description: Address the review comments on every open PR this chat opened and wait for CI. Where they are turned on, also request the deep AI review once a PR's comments are handled, fix what it finds, then start visual diffs when their gate opens. Runs forge's Babysit in drive mode, with or without a task.
---

# Address PR comments

Find the `address-pr-review` skill in your skill list. Forge sits beside it: read `../forge/SKILL.md`, `../forge/references/user-config.md`, and `../forge/playbooks/babysit.md` from that skill's folder, in full, then run Babysit in `drive` mode on every open PR this chat opened, as its Declare the mode step says.

On each PR, Babysit's state table already runs this order. Do not skip ahead:

1. Address every open review comment, bot and human, with `address-pr-review`.
2. Where Deep AI review is on in `user-config.md`, a PR with no open review comment left gets the deep AI review: one trigger comment, as Request deep AI review in `babysit.md` says. Never a second one on the same PR, except when its answer requested changes.
3. Address that review's actionable comments the same way, and push the fixes.
4. Wait for CI on the new head through subscriptions. Without them, use the bounded check loop in `skills/forge/references/platforms.md` (Check loops).
5. Where Visual diffs is on in `user-config.md`: a run starts only when `Meticulous Tests` needs a run and the gate in `../forge/references/meticulous.md` is open, meaning the user said it can run, or the deep AI review answered, its actionable comments are handled, and CI on the latest push completed. That file says how to start it.

Both are off by default. A repo with them off skips steps 2, 3, and 5.

Babysit's rules hold throughout: its stop rules, its merge-ready line, and no merge. Reply with one block per PR: what you fixed, replied to, and flagged, the comments you posted, and what each PR is waiting on.
