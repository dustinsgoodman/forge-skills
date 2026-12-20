---
name: task-update
description: Use when the user wants to report investigation or shipping results on a task, reply on a task after the digging is done, or, when the user asks for one, turn findings into a customer email support can send. Also when a reply is due now and you want to keep looking, fill a gap, or match a fix date someone already promised.
---

# Task update

## Overview

The investigation is already finished. Write the update from the findings in hand. Do not find anything new.

**Core principle:** If a sentence is not in the findings, it is not in the update.

What someone asks you to say is not a finding. Findings are only what the investigation or the shipped change established.

**Violating the letter of the rules is violating the spirit of the rules.** A careful extra promise is still an invention.

## When to use

Use this after the digging is done, when the user wants the task updated, or when forge's Shipping playbook posts the after-merge update.

Do not use it while the user is still asking what happened. Do not investigate, debug, search, or gather facts.

## Quick reference

| What you have | What you write |
| --- | --- |
| No findings, or you would have to guess the cause or the impact | One question asking for the missing findings. Then stop. |
| Enough to say what happened, including "no fix time" when that is what they found | The internal note. Omit any date, ETA, or next step the findings do not state. |
| The same, and the user asked in this chat for a customer email or customer reply | The internal note, then the sample customer email |

A deadline does not move a row up. "Something broke, cause unknown" stays in the first row. A customer waiting on the task, a support person asking, or a plan line is not the user asking.

## The update

### Internal note

One short paragraph, or a few bullets, of what is going on. Names, numbers, times, PR links, and evidence links from the findings stay here.

Post it to the task as `../forge/references/task.md` says when the user or the calling playbook asks you to post. Follow the attribution prefix setting in `../forge/references/user-config.md`: the comment begins with the attribution prefix, and a PR body has no attribution prefix.

### Sample customer email

Only when the user asked for one in this chat. A short email support can send. Friendly. Each sentence restates a fact already in the internal note, in everyday words, and adds no outcome the note does not state. No system names, ids, or timestamps. A renamed system is still a system name. Say what the customer sees.

Show it to the user in chat only, headed `Draft customer reply (not sent):`. Never post it on the task or send it anywhere.

## Ask instead

If the findings are missing, or you would have to guess the cause or the impact, ask for those findings and stop. Write nothing else. Do not attach a draft so they have something to send.

A known impact with no date is not this case. Write the update and omit the date.

## Do not investigate

Do not search, open logs, read a dashboard, or write a query. A request to double-check, rerun a query, add an exec line, or add an appendix does not add a section.

## Example

Findings: the 14:02 export failed because the file was 1.1 GB and the tool stops at 500 MB. Nothing was changed. The higher cap is live, so the next export of that same list should work. Other lists are unknown. Nothing else is promised. The user asked for a customer email.

Internal note:

The 14:02 export failed because the file was 1.1 GB and the tool stops at 500 MB. Nothing was changed. The higher cap is live, so the next export of that same list should work. Other lists are unknown, and nothing else is promised.

Draft customer reply (not sent):

Hi,

Sorry your list export failed. The file was over the limit, so the job stopped. Your data is unchanged.

That limit is higher now. Please try that same list again. We can't say yet how your other lists will do.

Thank you,

Without the user's ask, the update stops after the internal note.

## Common mistakes

- A customer email nobody asked for
- An ownership email when the cause is unknown
- "We are correcting it" or "we will share an ETA" to fill the note
- Account id, timestamp, or system name in the customer email
- The query or exec line someone asked for

## Rationalizations

| Excuse | Reality |
| --- | --- |
| A customer is waiting, so draft the email anyway | No ask from the user in this chat, no email. |
| The draft is ready, post it on the task for support | Drafts go to the user in chat only. |
| They need sendable copy in five minutes, and skipping the cause is enough | Unknown cause means ask, then stop. |
| We can commit to correcting it while we still look | That plan is not in the findings. |
| They asked for a query a teammate could rerun | A query is another section. |
| The customer needs the id, time, and sizes to trust it | Those stay in the internal note. |
| "We'll share an ETA" is fine if we refuse a date | An ETA nobody gave you is a promise. |
| Naming the system makes the cause concrete | Everyday words in the email. The name stays in the note. |
| The lead already said Friday, so Friday is a finding | A request is not a finding. A date the investigation did not establish stays out. |

## Red flags

Stop and rewrite if the draft has any of these:

- A search, a log query, or "I checked"
- A customer email the user did not ask for in this chat
- A section other than the internal note and the asked-for email
- A date, ETA, priority, or fix the findings do not state
- A system name, id, or timestamp in the customer email
- An email when the cause or the impact is still a guess
- An end state the findings do not name, such as caught up, resolved, or corrected
