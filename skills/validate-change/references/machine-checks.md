# Machine checks

Run the ones this run's surfaces need, before any check. Each result goes on the report's Setup line. A missing piece makes every check that needs it "not run", with the reason. First try to fix it: installing the repo's own dependencies or starting its own dev server is setup, not a blocker.

Print secrets as set or unset only, with this loop, over the names in the Test user variables setting and any the repo's docs require:

```bash
for v in <NAMES>; do
  printf '%s %s\n' "$v" "$(printenv "$v" | grep -q . && echo set || echo unset)"
done
```

- **App:** `curl -s -o /dev/null -w '%{http_code}\n' <App URL>` answers. If nothing listens, start it with the Start the app command, in the background or in tmux. Run one dev server at a time. If one is already running, confirm it serves this checkout and branch before you use it.
- **Service dependencies:** the database, cache, and queue the service needs are up, by the repo's own health check or a connection.
- **Browser:** a browser tool is connected (the Playwright MCP's `browser_*` tools, or the host's own), or `npx playwright --version` runs in the repo.
- **E2E:** the E2E suite's own dependencies are installed. Some monorepos leave them out of the root install.
- **Shared environment:** reachable, by the preflight the team's docs name.
- **Tracker:** the tracker is connected, per `../../forge/references/task.md`.
