# User config

The values below are the shipped defaults for every personal, team, or repo setting in forge. Every other forge file reads them from here. They assume nothing about your company: integrations are detected or off, and repo facts are read from the repo.

**Read the overrides first.** Before you use any value in this file, look in your skill list for a skill named `forge-config`: the user's own overrides, kept at `~/.claude/skills/forge-config/SKILL.md` in Claude Code (other hosts in `platforms.md`). If it is there, read it in full. No `forge-config` skill: use the defaults.

For each setting, the first of these that names it wins:

1. A value the user gives in chat, for that run only.
2. The `forge-config` block under `### Repos` for this exact repo, `#### `<owner>/<repo>``.
3. The `forge-config` block for its owner, `#### `<owner>/*``.
4. A `forge-config` table row with the same Setting name.
5. The default here.

A repo block may hold any setting in this file, so one `forge-config` covers several employers, clients, and personal projects. Under `### Task statuses`, a `forge-config` block replaces the block with the same project key, or adds that project. Any other `forge-config` section replaces the section here with the same heading.

**To change a default for everyone,** edit this file through a PR in the forge repo. Keep company names, IDs, and URLs out of it: those belong in `forge-config`.

## Work

| Setting | Default | Used by |
| --- | --- | --- |
| Commit and PR title scope | `auto`: the package or area the diff touches, spelled as the repo's recent commits spell it. No scope when the repo's commits use none. | The title format in `repo-facts.md` |
| Task ID in titles | `auto`: commit and PR titles end with ` [<TASK-ID>]` when the work comes from a tracker task. With no task, no suffix, unless the repo's recent commits carry IDs: then ask for one, once. Or `always`: ask once when there is no ID. Or `never`: the task link goes in the PR body only. | The title format in `repo-facts.md` |
| Attribution prefix on posts | The prefix from `rules/writing.mdc`: every post begins with `[🤖 <User Name> <Agent Name>] ` and a space, then the content, as in `[🤖 Sam's Forge] Plan v1 is below.` The robot emoji is required here, an exception to forge's no-emoji guidance. The User name and Agent name are resolved below. Posts carry no trailing ` — <Agent Name>` line. The exceptions are the bot trigger comments (Deep AI review below, `/meticulous run` in `meticulous.md`), which go out exactly as written so their bot parses them, and the review request message and QA evidence comment below, whose templates already start with the prefix. A PR body has no attribution prefix, and neither does a PR title or a commit: the body becomes the squash commit body. | Every post to the tracker, GitHub, or chat |
| Chat title | `<name> [<TASK-ID>]`, where the name is 3 to 7 words in sentence case that say what the work fixes or adds, such as `Fix reply count drift [ABC-123]` | "Name the chat" in `task.md` |
| GitHub user token | `GITHUB_PERSONAL_ACCESS_TOKEN`: the environment variable holding a GitHub token of the user's own, used when the run's `gh` is not the user, as in cloud runs | `github-posting.md` |
| Babysit after a PR is ready | `drive` mode, started automatically | `playbooks/opening-a-pr.md` |

### Agent name

`<Agent Name>` in the templates below is this agent's chat or display name, such as `API Migration Lead`. Resolve it once, at the start of the run and before forge renames the chat, then say `Posting as [🤖 <User Name> <Agent Name>].` in that reply so later turns keep it. Take the first that applies:

1. A name the user or your coordinator gave you in this chat.
2. Cloud run: the `name` field of `run-info` on the `cursor-cloud` server, unless it contains the task's ID or ends in ` [<TASK-ID>]`. Then it is a task name, not yours.
3. Fallback: `Forge`.

Forge's chat rename at intake never changes the Agent name: a task title would only repeat what the reader already sees.

### User name

`<User Name>` is the first name of the person the agent works for, in possessive form: `Sam's`. Add `'s` to every first name, including one ending in `s` (`James's`). Resolve it with the Agent name, and take the first that applies:

1. A name the user gave you in this chat, or your coordinator relayed from the user.
2. Cloud run: the owning user's name in `run-info` on the `cursor-cloud` server.
3. Local run: `git config user.name`, when it is a person's name and not an agent's.
4. None resolves: leave the User name out and post as `[🤖 <Agent Name>] `.

Use the first word of the name. Never ask the user for it.

## Integrations

| Setting | Default | Used by |
| --- | --- | --- |
| Tracker | `auto`, per Pick the tracker in `task.md`. Or name one: `github`, `linear`, `jira`, `clickup`, `local`. | Every task read and write |
| Tracker server | `auto`: the connected MCP server that serves the tracker. Name it here when more than one could match, such as a staging and a production server. | Every task read and write |
| Chat service | `none`. Or `slack`, `clickup`, or the name of another connected chat server. | `chat.md` |
| Observability | `auto`: a connected logs, metrics, or error-tracking server | `forge-why`, Perf issue, the forensics playbooks |
| Feature flags | `auto`: the flag tool or config file the repo's code reads | `forge-why`, Feature |
| Visual diffs | `none`. Or `meticulous`, per `meticulous.md`. | Babysit |

## Repos

A `forge-config` block here holds the facts forge cannot read from a repo, and any setting that differs there. With no block, forge discovers every fact as `repo-facts.md` describes. These settings may appear only in a repo block, or as a row that applies to every repo:

| Setting | Default | Used by |
| --- | --- | --- |
| Base branch | `auto`: the repo's default branch on GitHub | Every branch, diff, and PR |
| Check commands | `auto`, per `repo-facts.md` | Before every commit and push |
| Gate check | `auto`: the checks the base branch requires | Babysit |
| Start the app | `auto`: the command the repo's docs name | `validate-change` |
| App URL | `auto`: the URL that command prints | `validate-change` |
| Test environment | `local`. Or a shared environment by name, with its URL and how to reach it. | `validate-change` |
| Test user variables | `none`. Or the names of the environment variables holding the username and password of the main test user, then the second. Never the values. | `validate-change` |
| E2E command | `auto`: the E2E script the repo's docs name | `validate-change` |
| Deploy signal | `auto`: GitHub deployments, per `deploy-check.md` | Work that waits on a deploy |
| Deploy wait | One-shot checks at merge plus 2 hours and merge plus 4 hours, then stop and ask | `deploy-check.md` |

### Task statuses

Move the status in `task.md` finds the task's project here by its project key and sets the one status its stage row names, exactly as written. Each tracker file says what its project key is. A project not here gets no status move. To add one, copy a block into `forge-config` and set each row to a name from that project's available statuses. Every project needs all six rows; `check-skills.mjs` fails otherwise. Two stages may share a status. A project whose finished status depends on the branch merged to adds rows such as `Merged (staging)`: that row wins when every PR the plan names has that base.

#### GitHub Issues (`github`)

| Stage | Status |
| --- | --- |
| Investigating | `open` |
| In Progress | `open` |
| Code Review | `open` |
| Blocked | `open` |
| Merged | `closed as completed` |
| Won't do | `closed as not planned` |

#### Local task file (`local`)

| Stage | Status |
| --- | --- |
| Investigating | `investigating` |
| In Progress | `in progress` |
| Code Review | `code review` |
| Blocked | `blocked` |
| Merged | `merged` |
| Won't do | `won't do` |

## Review request rules

`forge-request-review` takes the first rule whose condition holds, and that rule alone requests review for the PR. A `forge-config` section with this heading replaces the whole list. Each rule is one line: the condition (a repo, a path, a CODEOWNERS team, or `always`), then one action. The actions are `github: <login or team>`, `chat: <channel ID>`, and `none`.

1. **Already requested.** The PR has a review request or a review from someone other than its author, as when CODEOWNERS requested one. Action: `none`.
2. **Nobody else to ask.** The base branch requires no approving review and the user is the repo's only collaborator with write access. Action: `none`.
3. **Fallback.** Always holds. Ask the user once who should review, use the answer for this PR, and offer it as a rule for their `forge-config`.

The chat message for a `chat:` action, sent as plain text. It starts with the attribution prefix, so it gets no trailing sign-off:

```
[🤖 <User Name> <Agent Name>] Ready for review: <PR URL>
```

## Deep AI review

An AI review that goes deeper than the bots that review every PR on open. Babysit requests it once per PR, after the bots finish and every bot thread is handled, and before the human review request (`playbooks/babysit.md`, Request deep AI review). It is off until Trigger comment is set.

| Setting | Default | Used by |
| --- | --- | --- |
| Trigger comment | `none`. Or the exact comment that starts the review, posted as one top-level PR comment with nothing else in it. | Babysit |
| Answer | A review or comment by the reviewer's account, submitted after the trigger comment. Set the account's login here, and how to tell its answer from a person's own review when the account is a User. | Babysit, `review-triage.md`, `address-pr-review` |
| Answer wait | The ready check: 60 minutes after the trigger comment | Babysit |

## Meticulous

Read only where Visual diffs is `meticulous`, per `meticulous.md`.

| Setting | Default | Used by |
| --- | --- | --- |
| Meticulous server | The MCP server named `Meticulous`, signed in with OAuth | Every Meticulous call in `meticulous.md` |
| Meticulous project | `auto`: the one project the server lists for this repo. Ask when there are several. | The `project` argument of every Meticulous call |

## QA evidence

`validate-change`'s report step posts these. The task comment is one per verification run, first line exactly as shown:

```
[🤖 <User Name> <Agent Name>] QA Evidence

<the validate-change report>

Files:
- [<file name>](<attachment URL>)

Run: <run key>
```

The PR block replaces itself in the PR's Test Plan section on each run:

```
<!-- qa-evidence:start -->
**QA evidence: <PASSED | FAILED | INCOMPLETE>** on `<short sha>`, run `<run key>`. Full report: [task](<task URL>).

<the report's check table>

<one embedded screenshot or video per claim it proves>
<!-- qa-evidence:end -->
```

With the `local` tracker, drop the "Full report" sentence: nobody else can open the file.

## Spend

| Setting | Default | Used by |
| --- | --- | --- |
| Eval cap | 5 runs or $50, whichever comes first | `playbooks/eval.md` |
| Swarm workers without asking | 5 | `forge-swarm` |
| Arena runners without asking | 4 | `forge-arena` |

## Models

Every `Task` call names its model. Never `inherit`.

| Role | Model |
| --- | --- |
| Judgment, prose, planning, debugging, the hardest code (sync, race, cache, cross-repo, unconfirmed cause) | Newest `claude-opus-*` slug the Task tool lists, at `high` |
| Code from an approved plan with a confirmed cause and a local change | Newest `claude-sonnet-*` slug, at `high` |
| Explorers, investigators, swarm workers, verifiers | Newest `claude-sonnet-*` slug, at `medium` |
| Second family for arena runners, cross-judges, and adversaries | Newest `gpt-*` slug, at `high` |
| Third family for `forge-interrogate` | Newest `gemini-*` slug, else newest `grok-*` |

## Risk checklist

The plan is **high risk** when any box is ticked, or when you cannot rule a box out. A repo with its own hazards replaces this section in `forge-config`.

- [ ] **Data or schema.** A migration, a schema or index change, a backfill, or a change to the shape of stored data.
- [ ] **Auth or permissions.** Who can see, change, or share something. Login, sessions, roles, guest access, tenant boundaries.
- [ ] **Breaking contract change.** An API, event, file format, or published package changes how it behaves today: a removed, renamed or retyped field, or a changed meaning. A net new field is not high risk on its own.
- [ ] **Deletes.** Deleting or hiding user data, or a bulk operation over many users or records.
- [ ] **Money.** Billing, payments, pricing, quotas, or entitlements.
- [ ] **Untrusted content.** Rendering, parsing, or sanitizing input someone outside the team wrote.
- [ ] **Infrastructure or secrets.** Deploy config, CI permissions, network rules, or how a secret is stored or read.
- [ ] **No clean revert.** Reverting the merge commit would not restore the old behavior: data written in a new shape, an email or push already sent, a removed flag whose old path is deleted.

With no box ticked, the plan is **medium risk** when it changes behavior users see or touches code shared outside your area, and **low risk** otherwise.
