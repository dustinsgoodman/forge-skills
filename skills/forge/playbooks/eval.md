### Eval

**You own the experiment design. Plan, blind, run, synthesize.**

**Budget.** Each eval has a hard cap: the eval cap in `../references/user-config.md` (default 5 runs or $50, whichever comes first). A run is one subagent the eval spawns: each candidate and each judge counts. Before starting, show the user the estimate: the number of runs, the model for each, and the dollar cost, labeled as an estimate. Price each run from its brief and expected output at the model's list price. Then start without waiting. Before each spawn, check that it fits both caps. Stop at the cap, even mid-plan, and report what ran. Only the user can raise a cap, for one eval, by naming the new number.

**Non-negotiables for blinding:**

- No `eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `compare`, `benchmark`, `candidate`, or `arena` in any directory, file, or prompt the candidate sees.
- The candidate prompt looks like an organic request from the user. State the goal, not the meta.
- No chain-eliciting cues. Don't ask the candidate to list which skills, principles, or files it applied. Grade chain-following from what it read and the shape of its output.
- Sanitize directory and slug names. Use project-shaped names the user might pick.
- Don't tell the candidate other candidates exist.
- The judge can know it's judging but sees outputs by sanitized label only, never by model name.
- Comparing two variants: one judge scores both sets in a single pass on one scale, blind to which set each came from.

**Steps:**

1. **Frame.** State the variant under test and what behavior counts as success. Write the rubric (3 to 6 concrete criteria) for the judge only.
2. **Estimate.** Fit the design inside the cap (for example 4 candidates and 1 judge), and show the estimate.
3. **Set up sanitized environments.** A working dir per candidate with the variant in place. Plant the context an organic task would have: a project skeleton, the skills the candidate would read.
4. **Author one organic prompt.** What the user would type. No leakage of what's being measured.
5. **Spawn the candidates** on different models per `forge-arena` Phase B, each in its own sanitized dir, with the same prompt.
6. **Spawn one blinded judge** on a different model family per `forge-arena` Phase C. A case set may also define a reader check, such as the newcomer check in `tests/pr-description/README.md`: spawn the reader as a judge-type run with fresh context, and give it only what the check prints. Each reader counts as a run.
7. **Verify the chain from transcripts, not self-report.** Read each candidate's transcript under the active workspace's `agent-transcripts/` directory (the system prompt names it; Claude Code and Codex paths in `../references/platforms.md`). Do not glob across `~/.cursor/projects/*/`, or the other hosts' transcript folders: that reads private chats from unrelated projects. Grade from the files each candidate opened and the shape of its output.
8. **Read every candidate output yourself** end to end. Compare to the judge's verdict. Disagreement means a biased model or an ambiguous rubric. Synthesize.

**Reply:** the variant under test, the estimate and what ran against the cap, the rubric, per-candidate notes, the judge's verdict, your synthesis, and whether to promote the variant.
