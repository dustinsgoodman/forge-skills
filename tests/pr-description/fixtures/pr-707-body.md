## ELI5 summary

Four food trucks were all told to park in the same spot. For months nobody noticed, because they always came on different days.

Then the town started running all four on the same day. The first truck parked and opened its window. The second truck arrived, found the spot taken, and went home, so every customer with an order there got nothing: all 19 orders marked failed.

Worse, a customer looking for the second truck sometimes walked up to the first one and got the wrong lunch. The real fix in this change: every truck gets its own parking spot.

Found by following one flaky CI run back to its machine: the suite that failed and the suite that blocked it ran in the same 12-second window. The collision has been possible since the day CI went from one worker to six.

After moving the four trucks, every other parking spot in town was checked for the same mistake. Two more problems were fixed. Everywhere else either has its own spot or opens only when the others are closed.

## Bug before fix

```mermaid
sequenceDiagram
    participant A as Worker 2 (rateQuote suite)
    participant M as CI machine ports
    participant B as Worker 5 (returns suite)
    Note over A,B: both workers start within one second
    B->>M: listen on port 4010
    M-->>B: ok
    A->>M: listen on port 4010
    M-->>A: address already in use
    Note over A: beforeAll throws - all 19 tests fail
    Note over B: suite passes and frees the port at the end
```

## Detailed summary

`parcels:test-integration` flakes with all 19 tests in `rateQuote.int.ts` failing on:

```
Error: listen EADDRINUSE: address already in use :::4010
```

Example: [CI run 70701, worker 2](https://ci.example.com/runs/70701) on a commit that only touched docs, so this is an existing flake on main.

Four integration suites hardcode the **same fake carrier port** `4010`:

- `test/carriers/rateQuote.int.ts`
- `test/carriers/pickup.int.ts`
- `test/carriers/customs.int.ts`
- `test/carriers/returns.int.ts`

CI runs **6 workers per machine**, and workers share the machine's ports. In the failing run, worker 5 started `returns.int.ts` first and held the port for 12 seconds (09:14:03 to 09:14:15, it passed), so `rateQuote.int.ts` could not start its own server and the whole suite went down.

An earlier change retried the server start three times. That band-aid (a) gives up after two seconds, which is shorter than any of the suites, and (b) does nothing when the port frees up and **another suite's fake carrier answers the request**.

## What

Give each file its own port, verified unused across `test/`, `src/`, and the compose file:

| file | old | new |
|---|---|---|
| rateQuote.int.ts | 4010 | 4015 |
| pickup.int.ts | 4010 | 4012 |
| customs.int.ts | 4010 | 4013 |
| returns.int.ts | 4010 | 4014 |

Checked traps: the `4010` in `docs/carriers.md` is the sandbox port of a real carrier, a coincidence, and is unchanged. Port 4011 is skipped because the local mail catcher uses it.

## Audit: the rest of the test suite

All 212 test files that open a port, write a file, or save a depot were scanned for values shared with another file, and every hit was checked by hand. The second commit fixes the two real ones:

| file | hazard | fix |
|---|---|---|
| `labelPrinter.e2e.ts` | writes to `/tmp/labels` and never empties it, so a retry counts the labels of the first try | a temporary folder per test, deleted after it |
| `manifestExport.e2e.ts` | saves the shared depot `depot-main`, which fails when the depot is already there, and leaves it behind | its own depot, saved with replace and deleted at the end |

Verified conforming, deliberately left unchanged:
- **Tracking suites** (port `4820`): three files share it, but they run in one worker by configuration, so they never overlap.
- **Webhook suites** (port `4900`): each asks the system for a free port and only logs `4900` as the default.
- **Depot import suites** (`depot-seed-31`): read the seeded depot and never write to it.

## Test plan

- Integration suites, local run with 6 workers: rateQuote 19/19, pickup, customs, and returns all pass. 31 passed, 0 failed.
- Ran the four suites 50 times in a loop with 6 workers: no port error.
- `labelPrinter` and `manifestExport` cannot run outside CI, because they need the label rendering service (they fail 5/5 on unmodified main locally). **CI on this PR is the proof for those two files.**

## Follow-up (not in this PR)

A lint rule could reject a hardcoded port in a test file. Same hazard class, wider reach.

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
