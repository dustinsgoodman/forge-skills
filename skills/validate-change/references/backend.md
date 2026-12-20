# Service checks, and the combined check

## Service

1. The repo's format, lint, type check and focused tests, then any integration tests on their own.
2. Run the changed service from this branch, in the Test environment setting of forge's [user config](../../forge/references/user-config.md#repos):
   - `local`: start it and its dependencies by the repo's docs, such as its compose file.
   - A shared environment: use the team's supported way to route your own traffic to your build, such as a preview deploy, a traffic-splitting tool, or a tunnel. Intercept only requests that carry your own marker, never everyone's.
3. Send real requests to the changed route as the main test user. Proof is the request, its status and the changed part of the body, the matching line in this process's own log, and a control: the same request answered by the base branch. Without the log line you may have hit another instance.
4. **Failure paths.** Send one request that the change must refuse or handle: bad input, no auth, or another user's record.
5. **Async work no request can reach** (queue consumers, scheduled jobs): the request row is "not run: not reachable by a request". Add a focused-tests row for tests that call the handler directly with the changed input and check its result.
6. **Changed SQL:** run it against a real database of the same engine, through the service or an integration test. Tests that mock the database never count. A migration runs up, down, and up again on a copy with rows in it.
7. Stop only the processes this run started.

Unit tests passing does not cover a blocked request check: its row is "not run" and the status is INCOMPLETE.

Read a token from an environment variable or file on each call (`-H "Authorization: Bearer $TOKEN"`). Never paste its value into a command.

## Combined check

When the frontend calls the changed route or reads its changed response, add a browser check with the frontend pointed at the changed service.

1. Point the local frontend at the local service, by the setting the repo's docs name. For a shared environment that routes by header, add the header in the browser to that service's host only (`page.context().route(...)`): a header on every request breaks third-party scripts through CORS.
2. Do the action and take a screenshot. Proof is the screenshot plus the service's log line for the same action.
3. Repeat the action against the unchanged service as the control.

If the frontend must be proven against a deployed service that does not have the change yet, the E2E green row is "not run: needs <the change> deployed" ([frontend.md](frontend.md#a-dependency-that-is-not-deployed-yet)).
