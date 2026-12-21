---
name: validate-change
description: Use when a change is built and must be proven on its real surface before its PR is marked ready, or when asked to validate, verify, test, or QA a change, check it in a real browser or against a running service, write a red-green E2E, or post validation evidence to a task.
---

# Validate change

Prove the change works on the real surface, then post the proof to the task.

A result you did not see is not a result. A check that did not run is "not run", never "passed".

**Inputs:** the task, plus the plan's change kind and Verification checks when there is a plan. **Output:** one report per run, with status PASSED, FAILED or INCOMPLETE, posted with its evidence files as one `QA Evidence` comment on the task, and as the evidence block in the PR's Test Plan when a PR is open. Only FAILED and INCOMPLETE block shipping.

## Pick the surface

The surface is where someone who uses the change would see it. Pick it from the diff, per repo:

| Surface | The diff changes | Real check |
| --- | --- | --- |
| Browser | What a page shows or does | Drive the running app: [references/frontend.md](references/frontend.md) |
| Service | A route, job, consumer, or query | Send real requests to the running service: [references/backend.md](references/backend.md) |
| CLI or script | A command's behavior or output | Run the command on real input, and on one input that must fail |
| Library or package | An exported API | Call it from a scratch consumer that imports the built package, not the source |
| Native app | A mobile or desktop screen | Drive a simulator or the app with the tool the repo's docs name |
| Config, CI, or infrastructure | A pipeline, build, or deploy file | The tool's own plan or dry run, or a run on the branch. Never apply to a shared environment. |

A change on two surfaces gets both lists, plus one check that crosses them.

## What to run

| Change kind | Checks | Evidence |
| --- | --- | --- |
| Bug fix, behavior change, new feature (browser) | Unit, lint, types; browser check; new E2E spec, red then green ×3 | a video of the interaction, per UI evidence |
| Visual-only bug fix, copy-only, style-only | Unit, lint, types; browser check. No E2E | before and after screenshots of the changed spot, per UI evidence |
| Refactor | Unit, lint, types; the surface's real check; existing E2E specs that cover the touched code, once | after screenshot or output |
| Service | Format, lint, types, focused tests; real requests. Async work no request reaches: focused handler tests | response, log line, and control request |
| CLI, library, config | Format, lint, types, tests; the surface's real check | the command and its output |

In a repo with no E2E suite, the E2E row is "not run: this repo has no E2E suite", and the new test that fails without the change takes its place, red then green. Never add an E2E framework to satisfy this table.

If anything a user can click, type, or see appear changes, it is a behavior change, not visual-only.

## UI evidence

A change users can see needs one of two kinds of media, or both:

- **A static visual change** (style, layout, copy, fonts, contrast): before and after screenshots of the changed spot, at each width and theme the change touches. The before comes from `origin/<base>`.
- **A behavior or interactive state** (anything clicked, typed, filtered, opened, animated, or loaded later): a video that drives the interaction from start to finish on the real surface. A screenshot of one moment does not prove it.
- **A change that does both** gets both.

These go in the PR body, per [references/report.md](references/report.md#update-the-pr). A pixel-diff percentage, a CI visual-diff comment, a preview link, or "checked locally" replaces none of them. The repo's own CI checks add to this skill and never stand in for it.

## Steps

1. **Pick the surface from the diff.** In each repo, `git diff --name-only origin/<base>...HEAD` plus `git status --porcelain`. If the plan names another surface or change kind, stop before any check and report what you found to whoever started the run. Do not re-plan.
2. **Check the machine** and fill the report's Setup line: [references/machine-checks.md](references/machine-checks.md). A missing piece makes every check that needs it "not run", with the reason.
3. **Get each user's session,** when the surface needs a login, at most once per user: [references/test-users.md](references/test-users.md).
4. **Run the checks** for each surface, in the order its table row lists them.
5. **Report and post** the evidence to the task and the open PR, once per run, then clean up: [references/report.md](references/report.md).

Where to run is the Test environment setting in forge's [user config](../forge/references/user-config.md#repos). Never run a check against production unless the user says so in this chat, and then only read.

## Stop rules

- Up to 3 fix attempts per failing check. An attempt is a change to the code, spec, or setup, then a rerun. After the third failure, report the check as failed.
- A blocked environment makes the check "not run", with the reason: a missing secret, a refused login, a `403`, a failed preflight, or a missing tool. Do not route around it with another person's account, another tenant's data, or a wider network rule.
- While the status is FAILED or INCOMPLETE, do not mark the PR ready or request human review. Report it; the user decides.
- Never start a visual diff run. Forge's Babysit owns them (`../forge/references/meticulous.md`).

## Report format

One row per check this skill requires for the surface and one per check in the plan's Verification section, including any that did not run:

```markdown
## Validation: <task id> — PASSED | FAILED | INCOMPLETE
Surface: <browser | service | CLI | library | native | config> · Change kind: <kind> · `<short sha>` on `<branch>`
Environment: <local | name> · Users: <none | main | main + second>
Setup: <one item per machine check, with its result>

| Check | Result | Evidence |
| --- | --- | --- |
| Unit tests `<project>` | passed | `<command>`: <n> passed |
| Browser: <action> | passed | `<task>-after.png` (attached) |
| E2E red, change reverted | failed as expected | `<spec>` failed at `<assertion>` |
| E2E green ×3 | passed | 3/3 passed |
| `<METHOD> <path>` | passed | `<status>`, log line `<line>`; control on the base `<status>` |
| `<job or consumer>` | not run | not reachable by a request |
| Focused tests `<job or consumer>` | passed | `<test command>`: <n> passed |
| <check> | not run | <reason> |

Not covered: <behavior no check reached, or "nothing">
```

**Status:** PASSED when every row passed ("failed as expected" counts), FAILED when any row failed, INCOMPLETE otherwise. Two rows do not make the report INCOMPLETE: "not run: not reachable by a request" when its focused-tests row passed, and "not run: this repo has no E2E suite" when the red-then-green test took its place.
