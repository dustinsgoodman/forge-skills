# Examples

All invented, for an online shop. Links are shown as `<task URL>`. Never copy a name or number from here into a body.

## Good evidence, missing opening: a config fix

+6/-4 in one YAML file. The proof is strong, and the opening is missing.

```markdown
## What

Moves the nightly stock export from 02:00 to 04:30 in `jobs.yaml`, and raises its timeout from 20 to 40 minutes.

## Why

The warehouse closes its books at 03:45. On 9 of the last 30 nights the export ran before that and sent yesterday's counts ([job history](<dashboard URL>)).

The job keeps its own schedule rather than waiting on the warehouse's "books closed" event. That event fires once per depot, so the export would run 14 times a night.

## Verification

`jobs validate jobs.yaml` exits 0. A dry run at 04:30 on staging finished in 26 minutes with 48,112 rows, the same count as the warehouse report.

Task: [ABC-263](<task URL>)
```

What to notice:

- **Why** gives the evidence (9 of 30 nights, with a link) instead of asserting it.
- The second paragraph is a **non-obvious implication**: the reviewer would otherwise ask "why not use the event?", and the answer is not in the diff.
- **Verification** gives the exact command, its result, and a count checked against a second source.
- Missing: the opening. The task link should lead, then the four lines:

```markdown
[ABC-263](<task URL>)

**What.** The nightly stock export now runs after the warehouse closes its books, and may take longer.
**Why.** On 9 of the last 30 nights it ran too early and sent the previous day's counts.
**How.** The job's start time moves two and a half hours later, and its timeout doubles.
**Impact.** Stores see correct stock each morning. Low risk: one job's schedule, and a revert restores it.
```

- With that opening, the What section goes, and Why keeps only the job history link and the event paragraph.

## Before and after: a one-line change with a 30-line body

One line of a refund email template changes. The before, excerpted:

```markdown
#### Summary

The RMA-2 notifier partial now interpolates the settlement window it previously elided.

- The window is derived from the tender class, so split tenders render the max of both. ...
- A null window falls through to the legacy copy, per the notifier contract. ...

#### Test plan

- Self-review: three passes, then a second look at the first fixes (6 findings: 3 fixed, 3 skipped as noted below).
- Skipped: the partial duplicates a sentence in `receipt.html:25`; ...
- The last two commits did not get a separate review.
- Suggest squash merge: 6 commits for one net line.
```

What goes wrong:

- The opening is written for someone who already knows the template ("RMA-2 notifier partial", "tender class"). It never says what customers were confused by.
- The test plan narrates review rounds. None of that changes how the reviewer reads a one-line diff.
- There is no risk line.
- The caveat that matters most (one mail client was never checked) is nowhere.

The after, in a template with Objective, Test Plan, and Summary:

```markdown
## Objective

[ABC-672](<task URL>)

**What.** The refund email now says how many days the money takes to arrive.
**Why.** The email only said the refund was sent, and 1 in 5 refund tickets asked when it would show up.
**How.** One sentence in the template prints the waiting time for the customer's payment method.
**Impact.** Customers with a refund know when to expect it. Low risk.

## Test Plan

- Sent the email to a test inbox for each payment method:
  - Card: "3 to 5 days". Gift card: "right away".
  - Card and gift card together: "3 to 5 days", the longer of the two.
- Not checked: Outlook on Windows, which renders templates differently.

## Summary

<!-- Provide a brief description of the changes. This section is also automatically filled by an AI reviewer. -->

One sentence added to `refund.html` (line 41):

- It prints the longest waiting time among the order's payment methods.
- With no known waiting time, the email keeps its old wording.

**Risk.** Low, and a revert undoes it: email text only.
```

What changed between them:

- The Objective opens with the four lines, in words an engineer outside the payments team follows. The Summary carries the change itself, and neither repeats the other.
- The test plan shows what the customer sees, and the "not checked" caveat sits next to it.
- The review-round narration is gone.
- The Summary's comment says an AI reviewer also fills it, so the comment stays and the change list goes under it.

## Good: targeted E2E as proof on a dense refactor

140 files. The Test Plan carries only what CI does not show, then the trailers untouched:

```markdown
## Test Plan

Ran the same 64 search and filter E2E tests against:

- [Deployed baseline](<run URL>)
- [This branch, served locally](<run URL>)

No hard failure was unique to this branch. The two saved-search failures also happen on the deployed baseline and are not regressions from this PR.

Made with [Cursor](https://cursor.com)

Preview: [Staging](<preview URL>) | [Task](<task URL>)
```

What to notice:

- One extra check, run against a baseline, so a reviewer can tell which failures this branch caused.
- No unit, lint, or type-check rows. CI shows those on the PR.

## Before and after: a dense opening bullet

The before:

```markdown
- The wishlist page (`wishlist-grid-v2`) moves off `LegacyGridAdapter` + `WishlistStore` onto the same virtualized grid Search and Category use (`createProductGrid` → `WishlistGrid`), so paging, sort persistence, sold-out badges and the compare tray are one code path.
```

The after opens with the four lines:

```markdown
**What.** With the new grid flag on, the wishlist page shows products in the same grid as search and category pages.
**Why.** The wishlist used an older grid, so paging, sorting, and sold-out badges each had a second version to maintain.
**How.** The page now builds its list through the shared product grid instead of its own.
**Impact.** Shoppers with the flag on get the search page's grid behavior; with the flag off, nothing changes.
```

What changed between them:

- The opening says what was wrong and what changes, without the class names. Those move to the bullets below, where a reviewer maps them to the diff.
- The flag-off behavior, the risk, is stated up front in Impact.
