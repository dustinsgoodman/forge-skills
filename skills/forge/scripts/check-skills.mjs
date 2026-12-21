#!/usr/bin/env node
// Validates a folder of skills: frontmatter, relative links, name clashes, forge's Task statuses, the tracker files' shared operations, no company's names in a shipped file, its visual diff limits, the deep AI review's rules, the requirement ledger's gates, plugin commands, no history rewrites, and the attribution prefix on posts but never in a PR body or example body.
// Usage: node check-skills.mjs <skills dir> [other skills dir ...]
// The first dir is checked. Later dirs (repo skills, ~/.cursor/skills-cursor) are only read for clashes.
// Prints one "<file>:<line>: <problem>" per finding. Exit 0 clean, 1 findings, 2 usage.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [root, ...others] = process.argv.slice(2);
if (!root || !existsSync(root)) {
  console.error('usage: node check-skills.mjs <skills dir> [other skills dir ...]');
  process.exit(2);
}
const problems = [];
const flag = (file, line, message) => problems.push(`${relative(process.cwd(), file)}:${line}: ${message}`);

const walk = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const skillDirs = (dir) =>
  readdirSync(dir)
    .map((entry) => join(dir, entry))
    .filter((path) => statSync(path).isDirectory() && existsSync(join(path, 'SKILL.md')));

const frontmatter = (text) => {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!m) return null;
  const fields = {};
  for (const line of m[1].split('\n')) {
    const kv = /^([a-z-]+):\s*(.*)$/.exec(line);
    if (kv) fields[kv[1]] = kv[2].replace(/^"(.*)"$/, '$1');
  }
  return fields;
};

const names = new Map();
for (const dir of skillDirs(root)) {
  const file = join(dir, 'SKILL.md');
  const fm = frontmatter(readFileSync(file, 'utf8'));
  if (!fm) {
    flag(file, 1, 'missing YAML frontmatter');
    continue;
  }
  if (!fm.name) flag(file, 1, 'frontmatter has no name');
  if (!fm.description) flag(file, 1, 'frontmatter has no description');
  if (fm.name && fm.name !== dir.split('/').pop()) flag(file, 1, `name "${fm.name}" does not match folder "${dir.split('/').pop()}"`);
  if (fm.name) names.set(fm.name, file);
}
if (existsSync(join(root, 'forge', 'SKILL.md')) && names.has('forge-config')) {
  flag(names.get('forge-config'), 1, 'forge-config is the name of the user\'s override skill; ship defaults in forge/references/user-config.md');
}

for (const other of others) {
  if (!existsSync(other)) continue;
  for (const dir of skillDirs(other)) {
    const fm = frontmatter(readFileSync(join(dir, 'SKILL.md'), 'utf8')) ?? {};
    const name = fm.name ?? dir.split('/').pop();
    if (names.has(name) && resolve(names.get(name)) !== resolve(join(dir, 'SKILL.md'))) flag(names.get(name), 1, `name "${name}" clashes with ${join(dir, 'SKILL.md')}`);
  }
}

// Subagent files live in the agents/ folder beside the skills dir, never inside a skill. A skill's agents/ holds only Codex's openai.yaml.
// Clashes are checked against the agents/ folder beside each other skills dir.
const agentsDir = resolve(root, '..', 'agents');
const otherAgentNames = new Map();
for (const other of others) {
  const dir = resolve(other, '..', 'agents');
  if (dir === agentsDir || !existsSync(dir)) continue;
  for (const entry of readdirSync(dir).filter((e) => e.endsWith('.md'))) {
    const fm = frontmatter(readFileSync(join(dir, entry), 'utf8')) ?? {};
    otherAgentNames.set(fm.name ?? entry.slice(0, -3), join(dir, entry));
  }
}
for (const dir of skillDirs(root)) {
  if (existsSync(join(dir, 'agents')) && readdirSync(join(dir, 'agents')).some((e) => e !== 'openai.yaml')) flag(join(dir, 'agents'), 1, `subagents belong in ${relative(process.cwd(), agentsDir)}/, not inside a skill`);
}
if (existsSync(agentsDir)) {
  for (const entry of readdirSync(agentsDir).filter((e) => e.endsWith('.md'))) {
    const file = join(agentsDir, entry);
    const fm = frontmatter(readFileSync(file, 'utf8'));
    if (!fm) {
      flag(file, 1, 'missing YAML frontmatter');
      continue;
    }
    if (!fm.description) flag(file, 1, 'frontmatter has no description');
    if (fm.name !== entry.slice(0, -3)) flag(file, 1, `name "${fm.name}" does not match file name "${entry}"`);
    if (otherAgentNames.has(fm.name)) flag(file, 1, `subagent name "${fm.name}" clashes with ${otherAgentNames.get(fm.name)}`);
  }
}

const LOCAL = /^(\.\.?\/|references\/|playbooks\/|scripts\/|principles\/)/;
for (const file of walk(root).filter((f) => f.endsWith('.md'))) {
  const lines = readFileSync(file, 'utf8').split('\n');
  let fence = false;
  lines.forEach((line, i) => {
    if (line.trimStart().startsWith('```')) fence = !fence;
    if (fence) return;
    const targets = [
      ...[...line.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]),
      ...[...line.matchAll(/`([^`\s]+\.(?:md|mjs|sh|tsv))`/g)].map((m) => m[1]),
    ];
    for (const raw of targets) {
      const target = raw.split('#')[0];
      if (!target || /^[a-z]+:/.test(target) || target.includes('<') || !LOCAL.test(target)) continue;
      const fromFile = resolve(dirname(file), target);
      const skillDir = join(root, relative(root, file).split('/')[0]);
      if (!existsSync(fromFile) && !existsSync(resolve(skillDir, target))) flag(file, i + 1, `broken link: ${raw}`);
    }
  });
}

// Every status move reads one exact name per stage from its project's block; a missing row stops the move at run time.
const userConfig = join(root, 'forge', 'references', 'user-config.md');
if (existsSync(userConfig)) {
  const lines = readFileSync(userConfig, 'utf8').split('\n');
  const start = lines.findIndex((l) => l.trim() === '### Task statuses');
  if (start < 0) flag(userConfig, 1, 'missing "### Task statuses" section');
  else {
    const end = lines.findIndex((l, i) => i > start && /^#{1,3} /.test(l));
    const section = lines.slice(start, end < 0 ? undefined : end);
    const stages = ['Investigating', 'In Progress', 'Code Review', 'Blocked', 'Merged', "Won't do"];
    const heads = section.flatMap((l, i) => (l.startsWith('#### ') ? [i] : []));
    if (!heads.length) flag(userConfig, start + 1, 'Task statuses configures no project (#### <name> (`<project key>`))');
    const seen = new Set();
    heads.forEach((h, n) => {
      const line = start + h + 1;
      const id = section[h].match(/\(`([^`]+)`\)\s*$/)?.[1];
      if (!id) flag(userConfig, line, 'project heading needs its project key as (`<key>`) at the end');
      else if (seen.has(id)) flag(userConfig, line, `project ${id} is configured twice`);
      else seen.add(id);
      const block = section.slice(h + 1, heads[n + 1]);
      for (const stage of stages) {
        const rows = block.filter((l) => l.startsWith(`| ${stage} |`));
        if (rows.length !== 1) flag(userConfig, line, `project ${id ?? '?'} needs exactly one "${stage}" row, has ${rows.length}`);
        else if (!/^\s*`[^`]+`\s*$/.test(rows[0].split('|')[2] ?? '')) flag(userConfig, line, `project ${id ?? '?'} row "${stage}" must name one status in backticks`);
      }
    });
  }
  const task = join(root, 'forge', 'references', 'task.md');
  if (existsSync(task) && !readFileSync(task, 'utf8').split('\n').some((l) => l.trim() === '### Move the status')) {
    flag(task, 1, 'missing "### Move the status" step');
  }
}

// task.md names the tracker operations; every tracker file implements each one, or says it is not available.
const taskRef = join(root, 'forge', 'references', 'task.md');
const trackersDir = join(root, 'forge', 'references', 'trackers');
const operationsIn = (file) => {
  const lines = readFileSync(file, 'utf8').split('\n');
  const start = lines.findIndex((l) => l.trim() === '## Operations');
  if (start < 0) return null;
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  return lines
    .slice(start, end < 0 ? undefined : end)
    .filter((l) => l.startsWith('| ') && !/^\| (Operation|---)/.test(l))
    .map((l) => ({ name: l.split('|')[1].trim(), how: l.split('|').slice(2, -1).join('|').trim() }));
};
if (existsSync(join(root, 'forge', 'SKILL.md'))) {
  const contract = existsSync(taskRef) ? operationsIn(taskRef)?.map((o) => o.name) : null;
  if (!contract?.length) flag(taskRef, 1, 'missing the "## Operations" table every tracker file implements');
  else if (!existsSync(trackersDir)) flag(trackersDir, 1, 'missing; each tracker has one file here');
  else {
    for (const entry of readdirSync(trackersDir).filter((e) => e.endsWith('.md'))) {
      const file = join(trackersDir, entry);
      const text = readFileSync(file, 'utf8').split('\n');
      for (const section of ['## Recognize', '## Server', '## Operations', '## Notes']) {
        if (!text.some((l) => l.trim() === section)) flag(file, 1, `missing "${section}" section`);
      }
      if (!text.some((l) => /Project key: /.test(l))) flag(file, 1, 'must say what its "Project key: " is; Task statuses blocks are keyed by it');
      const have = operationsIn(file) ?? [];
      for (const name of contract) if (!have.some((o) => o.name === name && o.how)) flag(file, 1, `Operations is missing "${name}"`);
      for (const { name } of have) if (!contract.includes(name)) flag(file, 1, `Operations has "${name}", which task.md does not name`);
      if (!readFileSync(taskRef, 'utf8').includes(`trackers/${entry}`)) flag(taskRef, 1, `Pick the tracker does not name trackers/${entry}`);
    }
  }
}

// A shipped file works for any company and any tracker. Company names go in a personal forge-config; tracker and chat tools go in their own files.
// The names to ban are private themselves, so they live in an untracked .private-terms file at the repo root: one regular expression per line.
const termsFile = resolve(root, '..', '.private-terms');
const terms = existsSync(termsFile) ? readFileSync(termsFile, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')) : [];
const COMPANY = terms.length ? new RegExp(terms.join('|'), 'i') : null;
const TRACKER_TOOL = /\bclickup|\bjira|\blinear\.app\b|atlassian/i;
const namesTrackers = ['trackers/', 'chat.md', 'task.md', 'user-config.md'].map((p) => join(root, 'forge', 'references', p));
for (const file of [root, ...['agents', 'rules', 'commands', 'hooks', 'templates'].map((d) => resolve(root, '..', d))].filter(existsSync).flatMap(walk)) {
  if (resolve(file) === fileURLToPath(import.meta.url) || !/\.(md|mdc|mjs|sh|json|tsv)$/.test(file)) continue;
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    const company = COMPANY?.exec(line);
    if (company) flag(file, i + 1, `names one company's system ("${company[0]}"); put it in a personal forge-config, or describe it generically`);
    const tool = TRACKER_TOOL.exec(line);
    if (tool && resolve(root, '..', 'templates') !== resolve(file, '..', '..') && !namesTrackers.some((p) => resolve(file) === resolve(p) || resolve(file).startsWith(`${resolve(p)}/`))) {
      flag(file, i + 1, `names a tracker ("${tool[0]}"); name the operation in forge/references/task.md and keep the tool in trackers/`);
    }
  });
}

// Each Meticulous run costs compute: one file may start runs, and never for every future commit.
const meticulous = join(root, 'forge', 'references', 'meticulous.md');
if (existsSync(join(root, 'forge', 'SKILL.md'))) {
  if (!existsSync(meticulous)) flag(meticulous, 1, 'missing; Babysit starts Meticulous runs only by its passes');
  else {
    const text = readFileSync(meticulous, 'utf8').split('\n');
    for (const section of ['## UI change', '## Gate', '## Passes', '## Start a run', '## Review the diffs', '## Record the verdicts']) {
      if (!text.some((l) => l.trim() === section)) flag(meticulous, 1, `missing "${section}" section`);
    }
  }
  for (const file of walk(root).filter((f) => f.endsWith('.md') || f.endsWith('.mjs'))) {
    if (resolve(file) === fileURLToPath(import.meta.url)) continue;
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      if (line.includes('run_deferred_test_run') && !/\bnever\b/i.test(line)) flag(file, i + 1, 'Meticulous runs start only by the /meticulous run comment in references/meticulous.md; run_deferred_test_run may appear only on a "never" line');
      if (line.includes('runOnAllFutureCommits') && !/\bnever\b/i.test(line)) flag(file, i + 1, 'runOnAllFutureCommits may appear only on a "never" line');
    });
  }
  if (existsSync(userConfig)) {
    const config = readFileSync(userConfig, 'utf8').split('\n');
    for (const setting of ['Meticulous server', 'Meticulous project']) {
      if (!config.some((l) => l.startsWith(`| ${setting} |`) && /`[^`]+`/.test(l.split('|')[2] ?? ''))) flag(userConfig, 1, `missing "${setting}" setting`);
    }
  }
  const template = join(root, 'forge', 'references', 'plan-template.md');
  if (existsSync(template) && !readFileSync(template, 'utf8').includes('\n- UI change: ')) flag(template, 1, 'Scope is missing "- UI change: "');
}

// Plugin commands sit in commands/ beside the skills dir; their relative paths resolve from a skill folder they name.
const commandsDir = resolve(root, '..', 'commands');
const commandFiles = existsSync(commandsDir) && existsSync(join(root, 'forge', 'SKILL.md')) ? walk(commandsDir).filter((f) => f.endsWith('.md')) : [];
for (const file of commandFiles) {
  const text = readFileSync(file, 'utf8');
  const fm = frontmatter(text);
  if (!fm?.name || !fm?.description) flag(file, 1, 'command needs name and description frontmatter');
  else if (fm.name !== file.split('/').pop().slice(0, -3)) flag(file, 1, `name "${fm.name}" does not match file name`);
  text.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/`(\.\.\/[^`\s]+\.md)`/g)) {
      if (!skillDirs(root).some((dir) => existsSync(resolve(dir, m[1].split('#')[0])))) flag(file, i + 1, `broken link from every skill folder: ${m[1]}`);
    }
  });
}

// The deep AI review is off until a user sets its trigger comment; Babysit owns when it is posted.
// A Meticulous run started by comment costs the same compute as one started by MCP, and the "always" forms test every later push.
if (existsSync(join(root, 'forge', 'SKILL.md'))) {
  const babysit = join(root, 'forge', 'playbooks', 'babysit.md');
  if (existsSync(babysit)) {
    const lines = readFileSync(babysit, 'utf8').split('\n');
    // A stacked PR's base is another PR's branch, which has no approval rule: without this line it could merge unreviewed.
    if (!lines.some((l) => l.startsWith('- `baseRefName` is the repo\'s base branch'))) flag(babysit, 1, 'merge-ready conditions need the "- `baseRefName` is the repo\'s base branch" line');
    if (!lines.some((l) => l.trim() === '#### Request deep AI review')) flag(babysit, 1, 'missing "#### Request deep AI review" section');
    const approval = lines.findIndex((l) => l.startsWith('- `reviewDecision` is `APPROVED`'));
    if (approval < 0) flag(babysit, 1, 'merge-ready conditions need the "- `reviewDecision` is `APPROVED`" line');
    else if (!/not the deep AI review's answer/.test(lines[approval]) || !/never counts/.test(lines[approval])) flag(babysit, approval + 1, "merge-ready approval must exclude the deep AI review's answer, which never counts");
    const row = lines.find((l) => /\| Request deep AI review \(below\) \|/.test(l)) ?? '';
    if (!/^\s*\| Deep AI review on:/.test(row)) flag(babysit, 1, 'the Request deep AI review row must start with "Deep AI review on:"; a repo with it off never gets the trigger');
  }
  if (existsSync(userConfig)) {
    const config = readFileSync(userConfig, 'utf8').split('\n');
    if (!config.some((l) => l.trim() === '## Deep AI review')) flag(userConfig, 1, 'missing "## Deep AI review" section');
    for (const setting of ['Trigger comment', 'Answer', 'Answer wait']) {
      if (!config.some((l) => l.startsWith(`| ${setting} |`))) flag(userConfig, 1, `missing "${setting}" setting under Deep AI review`);
    }
    const trigger = config.find((l) => l.startsWith('| Trigger comment |')) ?? '';
    if (!/^\| Trigger comment \| `none`/.test(trigger)) flag(userConfig, 1, 'Trigger comment ships as `none`; a review bot is one team\'s choice');
  }
  const pluginFiles = [...walk(root), ...commandFiles, ...[agentsDir, resolve(root, '..', 'rules')].filter(existsSync).flatMap(walk)];
  for (const file of pluginFiles.filter((f) => /\.(md|mdc|mjs)$/.test(f))) {
    if (resolve(file) === fileURLToPath(import.meta.url)) continue;
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      const always = /\/meticulous run always|`meticulous-run` label|\[meticulous run\]/i.test(line);
      if (always && !/\bnever\b/i.test(line)) flag(file, i + 1, 'Meticulous run-every-push triggers may appear only on a "never" line');
      if (!always && /\/meticulous run\b/i.test(line) && resolve(file) !== resolve(meticulous) && !line.includes('meticulous.md')) flag(file, i + 1, 'only references/meticulous.md may start a Meticulous run; name it on this line');
    });
  }
}

// The requirement ledger has one home. A closed row is an artifact, a report with an open row says so first, and a worker never hands an open row back as a question.
if (existsSync(join(root, 'forge', 'SKILL.md'))) {
  const ledgerRef = join(root, 'forge', 'references', 'requirement-ledger.md');
  const mention = (file, needle, message) => {
    if (!existsSync(file)) flag(file, 1, 'missing');
    else if (!readFileSync(file, 'utf8').includes(needle)) flag(file, 1, message);
  };
  if (!existsSync(ledgerRef)) flag(ledgerRef, 1, 'missing; every user turn writes its asks into the requirement ledger');
  else {
    const text = readFileSync(ledgerRef, 'utf8').split('\n');
    for (const section of ['## Build it', '## Close and reopen', '## Kickoff template', '## Relay gate', '## Report gate', '## Preference check']) {
      if (!text.some((l) => l.trim() === section)) flag(ledgerRef, 1, `missing "${section}" section`);
    }
    for (const phrase of ['Not run is not an acceptable final state for any row', 'stop with status OPEN, not DONE', '`OPEN:`', 'Only an artifact link', 'Never offer an open row as optional', '`not run`', '`not wired`', '`not tested`', '`no verdict`', '`did not`', '`blocked`']) {
      if (!text.some((l) => l.includes(phrase))) flag(ledgerRef, 1, `missing "${phrase}"`);
    }
  }
  if (!existsSync(join(root, 'forge', 'scripts', 'check-ledger.mjs'))) flag(join(root, 'forge', 'scripts', 'check-ledger.mjs'), 1, 'missing; the ledger rules are checked, not only written');
  mention(join(root, 'forge', 'SKILL.md'), 'references/requirement-ledger.md', 'must route every turn through references/requirement-ledger.md');
  mention(join(root, 'forge', 'SKILL.md'), '**Blocked by setup.**', 'Autonomy must route a missing tool, environment, or second test user to forge-figure-it-out');
  mention(join(root, 'forge', 'references', 'task.md'), 'refused while a requirement ledger row is open', 'Move the status must refuse Code Review while a ledger row is open');
  mention(join(root, 'forge-figure-it-out', 'SKILL.md'), 'requirement-ledger.md', 'must take a blocked ledger row as its predicate');
  mention(join(root, 'forge-arena', 'SKILL.md'), '### Verdict gate', 'missing the "### Verdict gate" section');
  mention(join(root, 'forge-arena', 'SKILL.md'), 'NO VERDICT:', 'a verdict with a blank or "not run" cell must read "NO VERDICT: <reason>"');
  mention(join(root, 'forge-arena', 'SKILL.md'), 'never judges or verifies its own work', 'a candidate\'s builder must not be its judge');
  mention(resolve(root, '..', 'agents', 'forge-agent.md'), 'requirement-ledger.md', 'the delegate must follow the ledger report rules');
  const handBack = /\bwant me to\b|\btell me if you want\b|\bstill open: decide whether\b/i;
  for (const file of walk(root).filter((f) => f.endsWith('.md'))) {
    if (resolve(file) === resolve(ledgerRef)) continue;
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      if (handBack.test(line)) flag(file, i + 1, 'phrases that hand an open ledger row back to the user are listed only in references/requirement-ledger.md');
    });
  }
}

// Forge merges the base in and pushes plain commits; it never rewrites an open PR's history.
const rulesDir = resolve(root, '..', 'rules');
const scanned = [...[root, agentsDir, rulesDir].filter((dir) => existsSync(dir)).flatMap(walk), ...commandFiles];
for (const file of scanned.filter((f) => f.endsWith('.md') || f.endsWith('.mdc'))) {
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (/\bnever\b/i.test(line)) return;
    const text = line.replace(/git worktree remove --force/g, '');
    if (/\brebas(e|ed|es|ing)\b/i.test(text)) flag(file, i + 1, 'rebase outside a "never" line; merge origin/<base> instead');
    if (/--force\b|--force-with-lease/.test(text)) flag(file, i + 1, '--force outside a "never" line; push new commits with a plain git push');
  });
}

// Posts begin with the attribution prefix "[🤖 <User Name> <Agent Name>] ". The old trailing " — <Agent Name>" sign-off is gone.
const mdFiles = scanned.filter((f) => f.endsWith('.md') || f.endsWith('.mdc'));
const negated = /\b(no|never|not|none|nor|neither|without|delete|drop|remove)\b/i;
const oldSignOff = /\s[—–-] <(Agent Name|role)>/;
const oldVocabulary = /\brole line\b|\bSign-off on posts\b|\bsign-off setting\b|\bSigning as\b/i;
for (const file of mdFiles) {
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (oldSignOff.test(line) && !negated.test(line)) flag(file, i + 1, 'trailing sign-off " — <Agent Name>" is retired; posts begin with "[🤖 <User Name> <Agent Name>] "');
    if (/^\s*[—–-]\s*<[^>]+>\s*$/.test(line)) flag(file, i + 1, 'a line holding only a sign-off like "— <Agent Name>" is retired; posts begin with the attribution prefix');
    if (oldVocabulary.test(line)) flag(file, i + 1, 'stale sign-off wording; the rule is the "attribution prefix" in rules/writing.mdc');
    if (/\bno (sign-off|attribution prefix)\b/i.test(line) && !/\bPR (bod(y|ies)|titles?)\b/.test(line)) flag(file, i + 1, 'posts begin with the attribution prefix in rules/writing.mdc; only PR bodies, PR titles and commits drop it');
  });
}
// A PR body becomes the squash commit body, so it carries no prefix and no sign-off.
const noPrefixInPrBody = /PR bod(y|ies) (has|carry) no attribution prefix/;
const PREFIX = '[🤖 <User Name> <Agent Name>] ';
const writingRule = join(rulesDir, 'writing.mdc');
if (existsSync(writingRule)) {
  const text = readFileSync(writingRule, 'utf8');
  if (!text.includes("`[🤖 <User's Name> <role>] `")) flag(writingRule, 1, 'missing the "[🤖 <User\'s Name> <role>] " prefix');
  if (!/robot emoji is required/i.test(text)) flag(writingRule, 1, 'must say the robot emoji is required, an exception to any no-emoji guidance');
  if (!/\bbegins with\b/.test(text)) flag(writingRule, 1, 'must say a posted message begins with the prefix');
  if (!/Never end a message with/.test(text)) flag(writingRule, 1, 'must forbid the trailing sign-off line');
  if (text.includes('(PR bodies;')) flag(writingRule, 1, 'PR bodies are listed among posts that carry the prefix');
  if (!noPrefixInPrBody.test(text)) flag(writingRule, 1, 'must say PR bodies carry no attribution prefix');
}
if (existsSync(userConfig)) {
  const config = readFileSync(userConfig, 'utf8');
  const row = config.split('\n').find((l) => l.startsWith('| Attribution prefix on posts |')) ?? '';
  if (!row.includes(`\`[🤖 <User Name> <Agent Name>] \``)) flag(userConfig, 1, `Attribution prefix on posts must begin posts with "${PREFIX}", the prefix in rules/writing.mdc`);
  if (!/robot emoji is required/i.test(row)) flag(userConfig, 1, 'Attribution prefix on posts must say the robot emoji is required');
  if (!noPrefixInPrBody.test(row)) flag(userConfig, 1, 'Attribution prefix on posts must say a PR body has no attribution prefix');
  if (!/^### User name$/m.test(config)) flag(userConfig, 1, 'missing the "### User name" section that resolves <User Name>');
  if (!config.includes(`${PREFIX}Ready for review: <PR URL>`)) flag(userConfig, 1, `the review request chat message must start with "${PREFIX}"`);
  if (!config.includes(`${PREFIX}QA Evidence`)) flag(userConfig, 1, `the QA evidence comment must start with "${PREFIX}"`);
}
for (const file of [join(root, 'forge-pr-description', 'SKILL.md'), join(root, 'validate-change', 'references', 'report.md')]) {
  if (existsSync(file) && !noPrefixInPrBody.test(readFileSync(file, 'utf8'))) flag(file, 1, 'the PR body step must say the body has no attribution prefix');
}
const prefixesPosts = /Attribution prefix on posts|attribution prefix setting|begins with the attribution prefix|prefixed per the Attribution prefix/i;
const prBodyLine = /\bPR (bod(y|ies)|descriptions?)\b/i;
const prefixWord = /attribution prefix|sign-off|\[🤖|— <(Agent Name|role)>/i;
const exampleBodyEnd = /^\s*[—–-]\s*(<[^>]+>|[A-Z][\w.'-]*(\s+[A-Z][\w.'-]*){0,5})\s*$/;
for (const file of mdFiles) {
  const text = readFileSync(file, 'utf8');
  if (prefixesPosts.test(text) && !noPrefixInPrBody.test(text)) flag(file, 1, 'tells posts to carry the attribution prefix, so it must also say a PR body has no attribution prefix');
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    if (prBodyLine.test(line) && prefixWord.test(line) && !negated.test(line)) flag(file, i + 1, 'a PR body or description has no attribution prefix; this line pairs one with a prefix or sign-off');
  });
  if (!file.startsWith(join(root, 'forge-pr-description'))) continue;
  let fenceStart = -1;
  lines.forEach((line, i) => {
    if (!/^\s*```/.test(line)) return;
    if (fenceStart < 0) return void (fenceStart = i);
    const body = lines.slice(fenceStart + 1, i).filter((l) => l.trim());
    fenceStart = -1;
    if (body.length && body[0].trim().startsWith('[🤖')) flag(file, i, `example PR body starts with an attribution prefix: "${body[0].trim()}"`);
    if (body.length && exampleBodyEnd.test(body.at(-1))) flag(file, i, `example PR body ends with a sign-off: "${body.at(-1).trim()}"`);
  });
}

// forge-pr-description is the one home for PR body rules; Opening a PR delegates to it.
const openingAPr = join(root, 'forge', 'playbooks', 'opening-a-pr.md');
if (existsSync(join(root, 'forge-pr-description', 'SKILL.md')) && existsSync(openingAPr) && !readFileSync(openingAPr, 'utf8').includes('../../forge-pr-description/SKILL.md')) {
  flag(openingAPr, 1, 'Title and body must be written with ../../forge-pr-description/SKILL.md');
}

// UI evidence has two kinds: screenshots for a static change, a video for behavior. Each home that states it keeps both.
const uiEvidence = [
  [join(root, 'validate-change', 'SKILL.md'), '## UI evidence'],
  [join(rulesDir, 'verification.mdc'), 'changes what users see'],
  [join(root, 'forge-pr-description', 'SKILL.md'), 'changes what users see'],
  [join(root, 'forge-pr-description', 'references', 'evidence.md'), '**Show UI changes.**'],
];
for (const [file, anchor] of uiEvidence) {
  if (!existsSync(file)) continue;
  const lines = readFileSync(file, 'utf8').split('\n');
  const at = lines.findIndex((l) => l.includes(anchor));
  if (at < 0) { flag(file, 1, `missing the UI evidence rule ("${anchor}")`); continue; }
  const text = anchor.startsWith('## ') ? lines.slice(at, lines.findIndex((l, i) => i > at && l.startsWith('## ')) >>> 0).join('\n') : lines[at];
  if (!/before and after screenshots/.test(text)) flag(file, at + 1, 'UI evidence must ask for before and after screenshots for a static change');
  if (!/\bvideo\b/.test(text)) flag(file, at + 1, 'UI evidence must ask for a video for behavior or an interactive state');
}

problems.forEach((p) => console.log(p));
process.exit(problems.length ? 1 : 0);
