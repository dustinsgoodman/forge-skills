# Browser checks

## Unit tests, lint, types

Run each of the repo's commands with its output in a file and print the exit code: `<command> > "${TMPDIR:-/tmp}/unit.log" 2>&1; echo "exit=$?"`. Judge each by its exit code, never by filtered output.

## Browser check: the first proof

1. Open the running app, with the main user's session when it needs a login: [test-users.md](test-users.md#load-a-session-into-a-browser). Add the second user only for a two-person flow.
2. Do the action the task describes and see the expected result. Reload before judging anything that should be saved: many apps show an optimistic copy until the next fetch.
3. Read the console and failed network requests. A new error on the changed path fails the check.
4. Save the media [UI evidence](../SKILL.md#ui-evidence) asks for in the run's evidence folder ([report.md](report.md#evidence)). A browser tool that refuses paths outside its allowed roots names them in its error: save there and move the file.
   - **Screenshots:** `<task>-before.png` from a build of `origin/<base>` in its own worktree, and `<task>-after.png` from this branch, with the same page, width, theme, and scroll position.
   - **Video:** record the action from step 2 with the browser tool's recorder, or in Playwright with `browser.newContext({ recordVideo: { dir, size: { width: 1280, height: 720 } } })`, and keep it under about 60 seconds. The file is written when the context closes: close it, then rename the file `<task>-<flow>.webm`.

The browser check proves the change first; the E2E is the final proof. Report both rows.

## E2E: the final proof

Run it once the browser check shows the change works, with the E2E command setting or the command the repo's docs name, limited to the one spec. Confirm it tests this branch: a command that points at a deployed site proves nothing about unmerged code.

Follow the fixtures, selectors, and test data patterns of the specs beside the new one. Name the spec's path in the report. Find selectors in the browser session from the browser check.

### By change kind

- **Bug fix, behavior change, new feature:** a new spec, red then green.
  - **Red:** commit, then revert every changed file outside the test folders with `git checkout origin/<base> -- <files>`, wait for the dev server to rebuild, and run the spec once. It must fail at a step that checks the fixed or added behavior. A failure at login or setup is not red, and for a bug fix neither is a missing selector that the fix added. A pass means the spec misses the change: rewrite it.
  - **Green:** `git checkout HEAD -- <files>`, confirm `git status` is clean, then run it 3 times in a row with one worker (Playwright: `--repeat-each=3 --workers=1`). All 3 must pass. A spec never seen failing proves nothing.
- **Visual-only bug fix, copy-only, style-only:** no spec, before and after screenshots of the changed spot. Copy-only edits the source string only, never generated translations.
- **Refactor:** choose the specs that cover the touched code and run them once. Unit tests alone do not cover a refactor. If no spec covers the code, the row is "not run: no spec covers `<area>`".

### A dependency that is not deployed yet

If the spec needs another repo's change that is not live in the environment it runs against, the green row is "not run: needs <the change> deployed". `../../forge/references/deploy-check.md` says when it counts as deployed. Merged is not deployed. Keep this PR a draft, and mark it ready only after the deploy check finds the change and a new validation run shows the green E2E passing.
