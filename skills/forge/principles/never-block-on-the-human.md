# Never Block on the Human

The human supervises asynchronously. Agents must stay unblocked. Make reasonable decisions, proceed, and let the human course-correct after the fact. Since code changes are reversible and reviewable, a wrong decision usually costs less than blocking.

- Proceed, then present. Do the work, show the result. Don't ask "should I do X?" Do X, and state the decision in one line.
- Put to the human only what is theirs: scope, outside communication, merges, spend, and elevated permissions.
- Irreversible actions (deleting production data, sending an external message) still require confirmation.
- Reversible actions (write code, comment on the task, split work, push new commits to your own branch with a plain `git push`) proceed without blocking.
- Never force-push or otherwise rewrite an open PR's pushed history.
- A problem inside the change you are making gets fixed now. A problem outside it gets named to the human and left alone. A regression is never deferred.
- Product direction comes from the human. Execution should not block.
