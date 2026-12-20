# Large PRs

Past a few thousand changed lines, both jobs change shape. You cannot hold the whole diff, and neither can the reviewer, so "where to look" becomes the most valuable thing the body says.

## Prose scales with decisions, not lines

A 50,000-line PR that regenerates clients or applies one codemod carries one or two decisions. Its body is barely longer than a bug fix's:

- State the mechanism once.
- Count the bulk: "one codemod, 412 call sites".
- Group the change table by directory or kind. Never list files one per row past the point a reviewer stops reading (about 15 rows).
- Route the review. Name the handful of hand-written files that deserve real attention, and call the bulk skimmable with the evidence for why ("generated header present in every sampled file").

## Gather without loading the diff

1. **Triage first.** Take additions, deletions, and file count from `gh pr view --json files,additions,deletions`, the file list from `gh pr diff <n> --name-only`, and the commit messages. Bucket files by directory and kind, and pick out the core that carries the mechanism (usually under ten files). GitHub refuses to serve an oversized diff (HTTP 406). That refusal means you are in this regime, so fetch files one at a time.
2. **Read the core files' diffs yourself.** The mechanism must live in the head that writes the summary. A relayed summary of it is where wrong bodies come from.
3. **Confirm the bulk by sampling.** Read a few files per bucket. If you can delegate, fan the buckets out in parallel on the explorers row of the Models table in `../../forge/references/user-config.md`. Each reader returns a verdict, a quoted line as evidence, and a count ("generated header present in all three, 38 files in bucket"). That is confirmation and counting, not narration. A hand edit hiding inside generated bulk is what sampling exists to catch. Without delegation, sample fewer files yourself, and say in the verification section what was sampled and what was assumed.
4. **Fact-check the draft before applying.** Check every count, number, and identifier in the body against the sources. Delegate this on the judgment row of the Models table if you can. Two kinds of claim fail this check most:
   - Breadth claims ("across the board", "every", "all N") stated wider than what you verified. Say only as much as you checked.
   - Claims carried over from the original body. A count that was true when the author wrote it can be stale after later commits. Re-check anything checkable that you carry over.
