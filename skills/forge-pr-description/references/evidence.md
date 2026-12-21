# How to verify: the Test Plan

The Test Plan answers two questions for the reviewer. How can I check this myself? What did the author already prove, and how?

In a forge run, the proof is the `validate-change` evidence block, which `../../validate-change/references/report.md` writes and replaces. These rules cover everything around it, and a body that has no block. Evidence files, secrets, and media follow that file's Evidence section and `../../forge/references/github-posting.md`.

## What goes in

- **Checks beyond routine CI.** Targeted E2E, manual or browser checks, local runs of suites CI cannot run, benchmarks. Include one only when the author, the user, or a `validate-change` report states it ran, with its outcome.
- **No lines for routine checks, wherever they ran.** A check CI also runs (unit or jest suites, lint, type-check, build) is routine whether it ran in CI, locally, in a sandbox, or after a codegen step, with or without a ✅. "Passed locally" is never evidence for it: the checks tab shows the result. Keep only a failure, with the failing suite named ("151 of 152 suites passed; the billing suite failed the same way on the base branch"), and a suite CI does not run.
- **Counted results stay.** A suite result the author reports with counts ("1841/1841", "312/312 across four crates") is evidence. Keep it on one line, exactly as reported.
- **Never turn a listed command into a pass.** A command in an old Test Plan is not proof it ran.
- **Manual test steps stay as written**, lightly tidied. They are instructions for QA. Do not question them or flag whether they ran.
- **New or changed tests get one line** on what they cover, with no commands or pass marks: "New unit tests cover tab-to-filter mapping and the default anchor."
- **CI and bot results from PR comments stay out of the body.** The checks tab carries them.
- **Nothing beyond routine CI and no new tests:** the section is one line. `Not verified end to end: <reason>` for a change a real run could show, `No additional validation beyond CI.` for one it could not (test-only, tooling).

## Order

1. **Proof.** What shows the change works: the `validate-change` evidence block, a before and after, a screenshot or video, a real request and its response, a test that failed before the fix and passes after. Proof beats steps: a reviewer trusts what ran over what they could run.
2. **How to check it.** The steps a reviewer or QA can repeat: the page and the click path, the request, the command. Skip it when the proof is the whole check.
3. **Counted results.** One line per non-routine count or failure, with its outcome.

**No proof.** Say so in one line, `Not verified end to end: <reason>`, never a paragraph per thing that did not run. A check that only CI can run gets its "not run" caveat inside its own line.

This example is invented. It shows the shape, not a real PR:

```markdown
## Test Plan

<!-- qa-evidence:start -->
...the validate-change block: the banner before and after, with screenshots...
<!-- qa-evidence:end -->

Open Settings > Billing on a workspace with an expired card. The banner shows the retry date.

- `billing-retry.e2e.ts` against the payments sandbox: 6 passed.
- `checkout.e2e.ts` not run: it needs the nightly card fixtures, so CI is the proof.
```

## Rules

- **Outcome per line.** Passed, failed, or "not run" with the reason. A check that did not run never reads as passed, and a partial run names what it covered ("2 of 3 runs").
- **Judge by exit code.** Report the command's exit code and its counts, never a filtered or summarized version of its output.
- **Name what only CI can prove.** When a file or check cannot run outside CI, say so in its line. That caveat is a reviewer-facing decision.
- **Show UI changes.** A static visual change gets before and after screenshots, and a behavior or interactive change gets a video of the interaction, per `../../validate-change/SKILL.md` (UI evidence). Each has alt text or a caption that says what it shows, and is uploaded into the body, never only linked. A pixel-diff percentage, a CI visual-diff comment, or a preview link is not this media.
- **One primary number for performance.** The number with its unit, as before -> after ("p95 render 420 ms -> 180 ms"), and a link to the runs. `../../forge-benchmark/SKILL.md` vets the number first.
- **Link, do not paste.** Long logs, metric tables, run transcripts, and SHA lists go behind a link. Paste only the line that proves the result.
- **Replace, do not append.** Newer evidence replaces the old in place. Two evidence blocks make the reviewer guess which is current.
