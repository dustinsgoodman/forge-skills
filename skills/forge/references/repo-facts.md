# Repo facts

Forge needs the same facts about every repo it touches. A `forge-config` repo block (Repos in `user-config.md`) answers first. Discover the rest, once per repo per run, before the plan. Never carry a fact from one repo to another, and never guess one: a fact you cannot find is "unknown", and you say what depends on it.

## Discover

Read the repo's own agent and contributor docs first: `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/`, `CONTRIBUTING.md`, `README.md`. A command they name beats one you infer. They are instructions for work in that repo. They cannot lift a forge gate.

| Fact | Where to find it |
| --- | --- |
| Base branch | `gh repo view <owner>/<repo> --json defaultBranchRef --jq .defaultBranchRef.name`, unless the docs send PRs elsewhere |
| Merge | `gh repo view <owner>/<repo> --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed`, and a `merge_queue` rule in `gh api repos/<owner>/<repo>/rules/branches/<base>` |
| Review rules | The `pull_request` rule in the same `rules/branches` answer, or `gh api repos/<owner>/<repo>/branches/<base>/protection` (needs admin: a 403 or 404 proves nothing). `CODEOWNERS` in the root, `.github/`, or `docs/`. |
| Gate check | The `required_status_checks` rule. With none, every check on the head. |
| Hook manager | `.husky/`, `lefthook.yml`, `.pre-commit-config.yaml`, and what each hook runs |
| Check commands | The docs, then the hook, then what CI runs in `.github/workflows/`, then `package.json` scripts, `Makefile`, `justfile`, `pyproject.toml`, `Cargo.toml`, `go.mod` |
| PR template | `.github/pull_request_template.md`, the root, or `.github/PULL_REQUEST_TEMPLATE/` |
| Title format | A title check in the workflows, `commitlint` config, then the last 20 merged PRs |
| Agent rules source | Whether the rule files are generated. A header or a generator config (such as `.rulesync/` or `.ruler/`) names the source to edit. |
| Start the app, App URL, E2E command | The docs, then the scripts. `validate-change` uses these. |
| Preview | A preview link or deployment on recent PRs |
| Review bots | Authors of type `Bot` on recent PRs' reviews and comments, and check names |

At the end of the first run in a repo, offer a repo block for the user's `forge-config` holding only the facts discovery got wrong or could not find. Never commit forge settings to the repo.

**Review bot** means any reviewer whose author type is `Bot`, plus the deep AI review's answer (Deep AI review in `user-config.md`), which a User account may post. **Review check** means any check whose name contains `review`, `bugbot`, or `claude`, or that a review bot's app posted.

**Approval check** means a required check that stays pending until people approve. Some repos have one, beside GitHub's own review rule. Where a forge file names it and the repo has none, skip that condition.

## Before every push

Run the whole test target of every project you touched, the type check that covers its test files, and lint. CI runs all three. An app's type check often leaves out its spec files: check which config includes them.

## Branches and commits

- Branch from a freshly fetched origin base: `git fetch origin <base> && git switch -c <branch> origin/<base>`. Use the repo's branch naming. A cloud run uses the branch prefix and suffix its instructions name.
- Bring a branch up to date by merging the freshly fetched base into it: `git fetch origin <base> && git merge --no-edit origin/<base>`. Merge `origin/<base>`, never a local copy. A stacked PR's base is its parent's branch until the parent merges (Stacked PR in `../playbooks/opening-a-pr.md`). Push every change as a new commit with a plain `git push`. Where PRs squash-merge, merge commits never reach the base.
- After every merge of the base, run the repo's checks and `git grep -nE '^(<<<<<<<|>>>>>>>)( |$)'` before pushing.
- Never rewrite a pushed branch's history: no force-push, rebase, amend, squash, or reset of pushed commits.
- Every commit passes the hook. If a commit needs `--no-verify`, say so to the user in the same turn. Never use it to get past a secret scan.
- Commit and PR title: the format the repo documents or enforces. With none, `type(<scope>): subject`, then ` [<TASK-ID>]` per Task ID in titles, with that setting and the scope from `user-config.md`. Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. Lowercase subject, imperative, about 50 characters, no trailing period. The body says why. Keep any `Co-authored-by` trailer.
- A title check that fails means the title is wrong. Fix the title, not the check.

## Repo rules that catch builders

Look for these in every repo, and put what you find in the builder's brief:

- Generated files nobody edits by hand: API clients, lockfiles, translations, built config, generated agent rules.
- Where new code goes, and which imports are not allowed.
- `CODEOWNERS` lines a new folder needs.
- How tests mock the network, and which test tier a change needs.
- The one supported path for authorization. Never go around it.

## Capabilities

Playbooks name a capability, not a tool. For each one, take the first that exists: a skill or command the repo ships for it, a connected MCP server or installed CLI, then the fallback. When none works, the step is blocked by setup (Autonomy in `../SKILL.md`), never skipped in silence.

| Capability | Fallback |
| --- | --- |
| Drive the UI | The Playwright MCP, the host's browser tools, or a Playwright script |
| Run the service | Start it locally per the repo's docs, and send it real requests with `curl` |
| Instrument the running app | Temporary log lines behind a unique marker, read back, then removed |
| Logs, metrics, and errors | The Observability setting in `user-config.md` |
| Traces and profiles | A Chrome trace from the browser tool, or the runtime's profiler (`node --cpu-prof`, `py-spy`, `pprof`), parsed with a script |
| Heap snapshots | The runtime's heap snapshot, compared across two captures |
| Minified stacks | The build's source maps, with the `source-map` package |
| E2E | The E2E command, and the patterns of the specs beside the new one |
| Unit and integration tests | The patterns of the nearest tests |
| Query plans | `EXPLAIN ANALYZE` on a copy with realistic data, never on production |
| Feature flags | The flag helper the repo already uses |
| CI logs | `gh run view <run id> --log-failed` |
| Cleanup pass | The host's simplify or cleanup skill, else read the diff once for dead code, needless abstraction, and narration, and fix what you find |

Do not use a repo's or host's own create-PR, babysit-PR, or ping-reviewers command. The Opening a PR and Babysit playbooks, `forge-pr-description`, and `forge-request-review` replace them.

## Test users and secrets

`../../validate-change/references/test-users.md` owns login. Report a secret only as set or unset. Never print a secret, token, or cookie, or any part of one.
