# Test users and sessions

## Who

The Test user variables setting in forge's [user config](../../forge/references/user-config.md#repos) names the environment variables that hold each login. Those are the only accounts these checks use.

| User | Use for |
| --- | --- |
| Main | Every check that needs a login |
| Second | Only flows that need two people: mention, share, assign, chat, presence |
| E2E | The users the repo's own E2E setup creates or logs in. Never swap these for the accounts above. |

With no setting, look for a seeded user in the repo's docs or seed script, for a local environment only. With neither, the checks that need a login are blocked by setup. Never use the user's own account, a real customer's, or one you signed up for in a shared environment.

Change data only in the task's own test data. In a shared environment every write shows up under the test user that made it.

## Log in once per user

Each user logs in at most once per run, and the saved session is reused for the browser and the API. Many login endpoints lock an account after a burst. Never retry a refused login, and never swap in the other user: every check that needs that user is then "not run".

Look for the repo's own login helper first: an E2E global setup, a token script, or a seed command that prints a session. Use it. Otherwise log in with a script that reads the variables itself, so no secret appears in a tool call:

```js
// login.mjs, run once per user from the repo that has Playwright installed:
//   node login.mjs <login URL> <NAME_OF_USERNAME_VAR> <NAME_OF_PASSWORD_VAR> <state file>
import { chromium } from 'playwright';
import { chmodSync } from 'node:fs';
const [url, userVar, passVar, out] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url);
await page.getByLabel(/email|username/i).fill(process.env[userVar]);
await page.getByLabel(/password/i).first().fill(process.env[passVar]);
await page.getByRole('button', { name: /log ?in|sign ?in|continue/i }).click();
await page.waitForURL((u) => !/log-?in|sign-?in/i.test(u.pathname), { timeout: 60000 });
await page.context().storageState({ path: out });
chmodSync(out, 0o600);
await browser.close();
console.log('session saved');
```

Adjust the selectors to the page. Save the state file outside the repo, in `${TMPDIR:-/tmp}/qa-session/`, one file per user.

## Load a session into a browser

Start the browser with the saved state: `storageState: '<file>'` in a Playwright script or config, or `--storage-state=<file>` with `--isolated` on the Playwright MCP. Then open a page only a signed-in user sees, and confirm it shows that user. If it does not, the session did not load: the browser rows are "not run".

Two people means two browser contexts, one state file each. Never use one user in two tabs for a two-person flow.

## Never

- Type a password into a browser through a tool call: tool arguments land in the transcript.
- Print a secret, token, cookie, or any part of one: no value, length, prefix, or bytes.
- Attach or commit a state file. It is a live session.
- Click Log out in the app while a saved session is in use: it can end every copy of it.
