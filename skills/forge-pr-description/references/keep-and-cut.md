# Keep and cut

The test for every line: does it change how the reviewer reviews this diff, or what someone needs from the record in a year? If neither, cut it. When in doubt about a number, a name, or a caveat, keep it. State each fact once, in the section where it works hardest.

## Keep, byte for byte

Extract and re-insert mechanically, never retype. In a draft returned in chat, copy trailing spaces, curly quotes, and em dashes exactly.

- Task, issue, and cross-repo PR links and `Closes` / `Fixes` lines, with their anchor text. Cross-repo references stay fully qualified (`owner/repo#123`). A bare task ID stays unlinked unless its real URL appears in the PR, the task, or the user's input.
- Attribution trailers ("🤖 Generated with ...", "Made with [Cursor](...)", the "Open in Web" / "Open in Cursor" `<div>`, session links), at the end. Add none the harness did not add.
- The `Preview: [QA](...) | [Staging](...) | ...` line.
- HTML-comment marker blocks: `<!-- CURSOR_SUMMARY -->`, `<!-- qa-evidence:start -->`, `<!-- meticulous-review:start -->`, sync markers. Whatever wrote a block owns it.
- Checklists with each item's checked state. Screenshots, videos, and other media.
- Manual test steps with every concrete value ("a board with 5 columns", a click path). They are instructions for QA.

## Keep when it earns its place

- Numbers that prove the change or that the reviewer must weigh, in the source's form and with their units: "1841/1841" stays "1841/1841", and "5s" never becomes a bare "5". A number that proves a claim the body no longer makes goes with the claim.
- Exact identifiers below the opening: error classes, status codes, constants, constraint names. When the values are the change (new ports, a config bump), a before and after table carries each new value. On a dense PR, keep the names a reviewer would search the diff for, two or three per bullet at most.
- Caveats and reviewer-facing decisions ("CI is the only proof for these two files"). Not-in-scope lists survive item for item.
- Scoped-out follow-ups, one line each.

## Cut

- Verification that changed nothing: audits and checked traps that found nothing get one sentence at most.
- Context the reviewer would not miss: how the work went, adjacent systems the change does not touch, and review rounds already resolved. What the feature is and how the area works today is not this: a newcomer needs it, so keep it.
- Prose that restates the change table or the title, and "This PR introduces..." openers.
- Process narration ("I investigated...") and claims of thoroughness ("exhaustively audited").
- Speculative benefits and guarantees the sources do not show.
- Catch-all sections ("Things to know", "Notes"): fold what earns a place into Non-obvious implications.
- Capitals for emphasis ("UNCONFIRMED"). Say "not confirmed", and say what would confirm it.
