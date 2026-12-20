````markdown
## Summary

[CORE-0](https://tracker.example.com/t/CORE-0)

**What.** Four carrier test suites each get their own port for the fake carrier, and two end-to-end suites stop sharing files and records.
**Why.** CI runs six workers on one machine, so two suites asking for the same port collided and one suite failed all 19 of its tests.
**How.** Each suite now uses a port, folder, or depot that no other suite touches.
**Impact.** The flaky carrier job stops failing on main. Test-only, low risk.

## What changed

| File | Old port | New port |
|---|---|---|
| rateQuote.int.ts | 4010 | 4015 |
| pickup.int.ts | 4010 | 4012 |
| customs.int.ts | 4010 | 4013 |
| returns.int.ts | 4010 | 4014 |

- `labelPrinter.e2e.ts` writes to a temporary folder per test and deletes it.
- `manifestExport.e2e.ts` saves and deletes its own depot instead of the shared one.

## Test Plan

- Integration suites locally with six workers: 31 passed, 0 failed, including rateQuote 19/19.
- The two e2e files cannot run outside CI, so CI on this PR is the only proof for them.

## Risk

Low: tests only, no runtime path, and a revert undoes it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_TESTFIXTURE707

<!-- CURSOR_SUMMARY -->
---

> [!NOTE]
> **Low Risk**
> Test-only changes; no runtime code paths affected.
> 
> **Overview**
> Fixes flaky `parcels:test-integration` failures caused by four carrier suites starting a fake carrier on the same port (`4010`) while CI runs several workers on one machine.
> 
> **Each suite now owns a port** so one worker’s server no longer blocks or answers for another’s:
> 
> | File | New port |
> |---|---|
> | `rateQuote.int.ts` | `4015` (+ comment that ports must be file-unique) |
> | `pickup.int.ts` | `4012` |
> | `customs.int.ts` | `4013` |
> | `returns.int.ts` | `4014` |
> 
> Also gives `labelPrinter.e2e.ts` a temporary folder per test and `manifestExport.e2e.ts` its own depot.
> 
> <sup>Reviewed by [Cursor Bugbot](https://cursor.com/bugbot) for commit 0000000000000000000000000000000000000707. Configure [here](https://www.cursor.com/dashboard/bugbot).</sup>
<!-- /CURSOR_SUMMARY -->
````
