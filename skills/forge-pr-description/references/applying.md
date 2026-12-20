# Apply a body to an open PR

Use this file only when the user explicitly asks you to update the PR ("apply it", "update the description"). A request to rewrite, shorten, or clean up a body is not that request. Opening a PR does not use this file: it creates the PR with the body.

## Find the editable region

- A body the cloud PR tool wrote sits between `<!-- CURSOR_AGENT_PR_BODY_BEGIN -->` and `<!-- CURSOR_AGENT_PR_BODY_END -->`. Edit only what is between them, and send back the whole body with the markers untouched.
- Every other HTML-comment block (`<!-- CURSOR_SUMMARY -->`, `<!-- qa-evidence:start -->`, `<!-- meticulous-review:start -->`, sync markers) is owned by whatever wrote it. Copy it byte for byte.

Byte-intact means copied mechanically: extract the region from the fetched body with a script or a file slice, and re-insert it the same way. Retyping drifts. A curly quote turned straight shows up as a spurious diff.

## Apply

1. Write the finished body to a scratch file.
2. Save the live body so the rewrite is reversible, and tell the user the path:

   ```bash
   gh pr view <url> --json body --jq .body > "${TMPDIR:-/tmp}/pr-<number>-body-before.md"
   ```

3. Compare that saved body with the one you drafted from. If it changed while you worked (a bot appended a summary block, a human edited, a `validate-change` run replaced its block), merge those changes into your draft rather than overwriting them.
4. Apply it as the poster `../../forge/references/github-posting.md` picks. A body that embeds files from `/opt/cursor/artifacts/` goes through the PR tool, per that file's Media in the PR body.
5. Fetch the body again and confirm every protected block is still present and unchanged: marker blocks, the Preview line, attribution trailers, links, and checklists. If one is missing, restore it from the saved body and apply again.

On a PR opened in the last few minutes, the review bot's summary block often arrives while you draft. Run steps 2 to 5 as one sequence, with no drafting between the fetch and the edit.

## Report

Tell the user the PR URL, the backup path, whether the title changed, and who it posted as.
