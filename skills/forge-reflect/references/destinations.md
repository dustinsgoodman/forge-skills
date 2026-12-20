# Where a skill edit goes

Find the skill's source first: its folder shows which row applies. Never edit an installed plugin copy (the "An installed plugin's copy" row in `../../forge/references/platforms.md`); the next plugin version replaces it.

| The skill is | Source | After approval |
| --- | --- | --- |
| A forge skill (`forge`, `forge-*`, `validate-change`, `address-pr-review`, `task-update`), a playbook, a principle, or a reference of `forge` | `skills/` in the forge repo (the `repository` field of the plugin manifest) | Run the Authoring a skill playbook there (`../../forge/playbooks/authoring-a-skill.md`): branch, `bash scripts/check.sh`, then Opening a PR. If the edit changes behavior, bump `version` in all three manifests. |
| A skill that lives in a product repo | Its folder there, or its source when the repo generates skills (Agent rules source in `../../forge/references/repo-facts.md`) | The same playbook, in that repo. Run its generate step and commit the output with the source. |
| A skill of another plugin, or a Cursor built-in | The personal skill folder (the "A personal skill" row in `../../forge/references/platforms.md`) | Copy the skill folder there, edit the copy, and tell the user it now shadows the installed one. |
| A setting for this user or one repo (tracker, commit scope, status names, commands, environments, models) | The personal `forge-config` skill; see the `forge-config` row in `../../forge/references/platforms.md` | Edit that file only; keep other settings as they are. |

Before approval, show each proposal's destination from this table.
