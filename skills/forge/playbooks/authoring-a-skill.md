### Authoring or modifying a skill

**You own the skill's voice.**

1. Find where the skill lives. A repo may generate its skill files from a source folder (Agent rules source in `../references/repo-facts.md`): edit the source and run its generate step. Forge and its skills live in the forge repo (the `repository` field of its plugin manifest) under `skills/`, with their subagents under `agents/`: edit there, by that repo's `AGENTS.md`. Never edit a generated or installed copy.
2. Use the host's own skill-writing skill (`create-skill`, `skill-creator`) when your skill list has one. Otherwise follow this playbook alone.
3. Check the name against pstack's skills, the repo's own skills, and the host's built-ins. A clash is a rename.
4. Validate: `node <forge skill dir>/scripts/check-skills.mjs <skills dir> [other skills dirs]` checks the frontmatter, that referenced files exist, that relative links resolve, and that no two skills share a name.
5. Test cases if structural. Skip if subjective. An Eval settles whether a change moves agent behavior.
6. Run **Opening a PR** in the repo that holds the skill, and tell the user what changed.

When in doubt, delete. Keep only prose that changes a decision. Tell it to do the thing and skip the reason. Explain only when the rule is confusing without one. Point at structural sources (types, READMEs, config) per Encode Lessons in Structure. Delegate to other skills by path. Don't restate. A workflow you keep hitting but isn't captured gets a proposed new skill. `forge-reflect` proposes edits from a session's evidence and ends here once the user approves them.

**Reply:** summary of the skill, key design decisions, validation output.
