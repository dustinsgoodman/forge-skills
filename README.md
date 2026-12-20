# Forge

A plugin of agent skills for Claude Code, Cursor, and Codex. `/forge <task>` reads a task from your tracker, picks a playbook, keeps the task's status and decision record current, proves the change on its real surface, and drives the PR to merge-ready. You decide the high-risk plans and the merges.

Forge is a port of [pstack](https://github.com/cursor/plugins/tree/main/pstack). It works with GitHub Issues, Linear, Jira, ClickUp, or no tracker at all, and with any repo hosted on GitHub.

## How it works

1. **Intake.** Forge finds the tracker from the task's URL or ID, reads the task, moves it to Investigating, and picks one of 16 playbooks.
2. **Plan.** It learns the repo (base branch, check commands, review rules), writes a plan, and posts it to the task. Low and medium risk plans go ahead. A high-risk plan gets an adversarial review, then waits for you.
3. **Build.** A fresh subagent builds from the plan on its own branch.
4. **Prove.** `validate-change` runs the change where its users would see it, such as a browser or a running service, and posts the evidence.
5. **Land.** Forge opens the PR, answers review threads, fixes CI, requests review once, and reports merge-ready. It merges only when you say so.

Every ask you make goes into a requirement ledger, and only a link to an artifact closes a row.

## Install

Your GitHub credentials need access to this repo. Forge also needs the [`gh` CLI](https://cli.github.com), signed in (`gh auth login`), and the MCP server for your tracker when it is not GitHub Issues.

**Claude Code**

```bash
claude plugin marketplace add dustinsgoodman/forge-skills
claude plugin install forge@forge
```

Start a task with `/forge:forge <task>`. To try a local clone, run `claude --plugin-dir <path to the clone>`.

**Codex**

```bash
codex plugin marketplace add dustinsgoodman/forge-skills
codex plugin add forge@forge
```

Open `/hooks` and trust the two `rules-context.sh` hooks: without them the rules never load. Start a task with `$forge:forge <task>`.

**Cursor**

```bash
mkdir -p ~/.cursor/plugins/local
git clone https://github.com/dustinsgoodman/forge-skills.git ~/.cursor/plugins/local/forge
```

Run Developer: Reload Window. Start a task with `/forge <task>`. A team admin can import the repo as a marketplace instead.

## Configure

Forge runs with no setup. It detects the tracker, reads each repo's facts from the repo, and leaves optional integrations off. Add a personal `forge-config` skill for what it cannot detect:

```bash
mkdir -p ~/.claude/skills
cp -R <path to the clone>/templates/forge-config ~/.claude/skills/forge-config
```

In Cursor the folder is `~/.cursor/skills/`, and in Codex `~/.agents/skills/`. Plugin updates leave it alone.

One file covers every place you work. A block for `acme/*` sets an employer's tracker and chat, a block for `acme/web` sets one repo's commands, and your own repos can use GitHub Issues. What you are most likely to set:

| Setting | Why |
| --- | --- |
| Tracker | `ABC-123` could be Linear, Jira, or ClickUp when more than one is connected |
| Task statuses | Forge moves no status in a project until its status names are mapped. GitHub Issues works without this. |
| Test user variables | The names of the environment variables that hold your test logins |
| Review request rules | Who to ask. With no rule and no CODEOWNERS request, forge asks you. |

`skills/forge/references/user-config.md` lists every setting and its default. Keep company names and IDs in your `forge-config`, not in this repo.

## Commands

| Command | Job |
| --- | --- |
| `/forge <task or ask>` | Do the work, from a task or a plain request |
| `/forge status <task>` | Report where a task stands. Changes nothing. |
| `/forge review <PR URL>` | Draft a read-only review of someone else's PR |
| `/forge catchup`, `/forge catchup video` | What changed since your last message, and what waits on you |
| `/forge reflect` | Turn this chat's lessons into skill edits for you to approve |
| `/forge correct [mistake]` | Make a mistake agents repeat in a repo impossible |
| `/address-pr-comments` | Handle review comments and CI on every PR this chat opened |

In Claude Code, put `forge:` after the slash.

## Skills

| Skill | Job |
| --- | --- |
| `forge` | The router: rules, principles, and playbooks |
| `forge-how`, `forge-why` | How code works, and why it has its shape |
| `forge-architect`, `forge-arena` | Sketch a design across models, pick a base, graft in the best of the rest |
| `forge-interrogate` | Adversarial review by several models |
| `forge-swarm` | Parallel workers with one report |
| `forge-benchmark` | Vet a perf number before reporting it |
| `forge-unslop`, `forge-writing` | Writing rules |
| `forge-pr-description` | PR titles and bodies |
| `forge-no-comments` | Comment pass before review |
| `forge-trail` | Decision trail for long runs |
| `forge-request-review` | One review request per PR, by your rules |
| `forge-catchup`, `forge-catchup-video` | Catch you up, read-only. The video needs `ffmpeg` and a headless Chrome. |
| `forge-reflect`, `forge-correct` | Learn from a session, and from a repo's history |
| `forge-figure-it-out` | Design a workflow when no playbook fits |
| `validate-change` | Prove a change in a browser, service, CLI, or library |
| `address-pr-review`, `task-update` | Reply on PR threads, and post an update on a task |

The plugin also ships two subagents (`agents/`) and four always-on rules (`rules/`). Cursor loads the rules itself. In Claude Code and Codex a session hook prints them.

## What forge does not do yet

- **Other code hosts.** PRs, checks, and reviews go through `gh`. GitLab and Bitbucket are not supported.
- **Some pstack playbooks.** Hillclimb, Visual parity, Orchestrate, Autopilot, Session pickup, and Pause safely are not ported.
- **Mobile simulator cleanup** in Worktree cleanup.

## License and credits

Forge is built on [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, under the MIT License. The notice is in `THIRD_PARTY_NOTICES.md`. Forge itself is under the MIT License too, in `LICENSE`.

## Change forge

Read `AGENTS.md`, then run `bash scripts/check.sh` before you push. CI runs the same script.
