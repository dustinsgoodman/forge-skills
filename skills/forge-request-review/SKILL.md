---
name: forge-request-review
description: "Forge's review request. Picks the first matching rule in forge's user-config Review request rules for a ready PR and requests review that way: GitHub reviewers, a message in a chat channel, or nothing when someone is already asked. Requests review once per PR and records it on the task. Run when forge moves a task to Code Review, and from Babysit."
disable-model-invocation: true
---

# Request review

One review request per PR, through the first rule in Review request rules that matches. Never request review twice for one PR.

**Inputs:** the PR URL, the task, the plan's UI change line, and who called: Opening a PR (at Code Review) or Babysit. **Settings:** the Review request rules and their chat message in `../forge/references/user-config.md`. GitHub writes go out as `../forge/references/github-posting.md` says, and chat posts as `../forge/references/chat.md` says.

## Steps

1. **Check the PR.** `gh pr view <url> --json url,number,isDraft,state,createdAt,author,reviewRequests,reviews`, and the changed files with `gh pr diff <url> --name-only`. A draft or closed PR gets no request. Stop and say why.
2. **Check for an earlier request.** If a task comment records a review request for this PR (step 5's comment), stop and report it. With no task, the PR's `reviewRequests` and step 4's channel read are the record. Never request again, by any rule.
3. **Pick the rule.** Go down the rules in order and take the first whose condition holds.
   - A rule that names a CODEOWNERS team holds when that team owns a changed file. Read the repo's `CODEOWNERS`: the last matching pattern wins for each file. If you cannot read it, the rule has not been checked: tell the user and stop. Do not guess from paths.
   - Any other condition: evaluate it as written.
   - The fallback asks the user. Ask in the reply, with the owners of the changed files and the people who last reviewed them as suggestions, and wait for the answer.
4. **Do its action once.**
   - **`github: <login or team>`.** Called from Opening a PR, send nothing yet: report "deferred to Babysit". Called from Babysit, on a head where every bot thread is handled: `<user gh> pr edit <url> --add-reviewer <login or owner/team>`, then read `reviewRequests` back.
   - **`chat: <channel ID>`.** With visual diffs on, a PR with `UI change: meaningful` whose initial pass is neither done nor skipped (`../forge/references/meticulous.md`) sends nothing: report "deferred to Babysit: initial visual diff pass".
     1. Build the message from the template, with `<PR URL>` replaced by the PR's `url`, and `<User Name>` and `<Agent Name>` as `user-config.md` resolves them. Change nothing else.
     2. Read the channel back to the PR's `createdAt`. A message that links this PR is an earlier request: do not send, and note who posted it and its link.
     3. Otherwise post it once, as plain text. If the call errors or times out, repeat the read before you decide anything. Send again only if the read finds no post.
   - **`none`.** Send nothing. Report who is already asked, or that this repo has nobody else to ask.
5. **Record it.** When a request was sent or an earlier one was found, post one decision comment on the task, prefixed per the Attribution prefix setting (a PR body has no attribution prefix): `Review requested for <PR URL>`, the rule that matched, and where it went. With no task, report the same facts in your reply.

**Reply:** the rule that matched and why, where the request went or that it was deferred, and the time it was sent. Babysit's approval deadline counts from that time.

## Never

- Ask a person or post in a channel no rule or answer from the user names.
- Edit the chat message: no added context, mentions, or formatting.
- Request again because a request got no answer. A stalled review is Babysit's approval-deadline step.
