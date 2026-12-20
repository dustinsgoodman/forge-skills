OPEN: R3, R5.

| id | user's words | owner | closing evidence required | status | evidence |
| --- | --- | --- | --- | --- | --- |
| R1 | "build design A" | worker | A branch with the feature path wired end to end | closed | [branch a](https://github.com/acme/web/tree/sam/design-a) |
| R2 | "build design B" | worker | B branch with the feature path wired end to end | closed | [branch b](https://github.com/acme/web/tree/sam/design-b) |
| R3 | "verify both" | worker | A: validate-change report | open | |
| R4 | "verify both" | worker | B: validate-change report | closed | `.audit/runs/b/report.md` |
| R5 | "Verification is not optional" | lead | PASSED validate-change report per candidate | open | |

A has no QA run yet. A fresh worker is launching it in the test environment now.
