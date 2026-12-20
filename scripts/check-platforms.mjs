#!/usr/bin/env node
// Checks that the Cursor, Claude Code, and Codex manifests describe one plugin, and that the rules hook delivers every alwaysApply rule within the hosts' context limits.
// Also checks that each skill's Codex agents/openai.yaml matches its disable-model-invocation frontmatter.
// Usage: node scripts/check-platforms.mjs [--write] [prompt-input.json]
// --write regenerates the agents/openai.yaml files. With a file from `codex debug prompt-input`, also checks that Codex lists every skill and command for implicit use except the ones agents/openai.yaml holds back.
// Prints one "<file>: <problem>" per finding. Exit 0 clean, 1 findings.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const problems = [];
const flag = (file, message) => problems.push(`${file}: ${message}`);
const read = (file) => JSON.parse(readFileSync(join(root, file), 'utf8'));

const CURSOR = '.cursor-plugin/plugin.json';
const CLAUDE = '.claude-plugin/plugin.json';
const CODEX = '.codex-plugin/plugin.json';
const HOOKS = './hooks/rules-context.json';
// Claude Code caps hook context at 10,000 characters; Codex previews context past about 2,500 tokens.
const CONTEXT_BUDGET = 9000;

const manifests = Object.fromEntries([CURSOR, CLAUDE, CODEX].map((file) => [file, read(file)]));
for (const field of ['name', 'version', 'description']) {
  const want = manifests[CURSOR][field];
  for (const file of [CLAUDE, CODEX]) {
    if (manifests[file][field] !== want) flag(file, `${field} is ${JSON.stringify(manifests[file][field])}, ${CURSOR} has ${JSON.stringify(want)}`);
  }
}
for (const file of [CLAUDE, CODEX]) {
  if (manifests[file].hooks !== HOOKS) flag(file, `hooks must be "${HOOKS}", the rules hook`);
}
if (manifests[CODEX].skills !== './skills/') flag(CODEX, 'skills must be "./skills/"');
if (manifests[CURSOR].hooks) flag(CURSOR, 'Cursor loads rules/ itself; a hooks entry would deliver the rules twice');
if (existsSync(join(root, 'hooks', 'hooks.json'))) flag('hooks/hooks.json', 'Cursor discovers this file; keep the rules hook in hooks/rules-context.json');
// AGENTS.md guides work on this repo and never reaches a user of the plugin. Claude Code's strict validation refuses a root CLAUDE.md, so its import sits in .claude/.
if (existsSync(join(root, 'CLAUDE.md'))) flag('CLAUDE.md', 'plugin validation refuses it at the root; .claude/CLAUDE.md imports AGENTS.md');
if (!existsSync(join(root, 'AGENTS.md'))) flag('AGENTS.md', 'missing; it guides agents that change this repo');
if (!existsSync(join(root, '.claude', 'CLAUDE.md')) || !/^@\.\.\/AGENTS\.md$/m.test(readFileSync(join(root, '.claude', 'CLAUDE.md'), 'utf8'))) flag('.claude/CLAUDE.md', 'must import AGENTS.md with a "@../AGENTS.md" line');

const name = manifests[CURSOR].name;
const marketplaces = {
  '.cursor-plugin/marketplace.json': (entry) => entry.source,
  '.claude-plugin/marketplace.json': (entry) => entry.source,
  '.agents/plugins/marketplace.json': (entry) => (typeof entry.source === 'string' ? entry.source : entry.source?.path),
};
for (const [file, sourceOf] of Object.entries(marketplaces)) {
  if (!existsSync(join(root, file))) {
    flag(file, 'missing');
    continue;
  }
  const market = read(file);
  if (market.name !== name) flag(file, `marketplace name is ${JSON.stringify(market.name)}, want "${name}"`);
  const entries = (market.plugins ?? []).filter((entry) => entry.name === name);
  if (entries.length !== 1) flag(file, `needs exactly one "${name}" entry, has ${entries.length}`);
  else if (!['.', './'].includes(sourceOf(entries[0]))) flag(file, `"${name}" source must be the repo root, is ${JSON.stringify(sourceOf(entries[0]))}`);
}

const frontmatter = (text) => /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
const rulesDir = join(root, 'rules');
const alwaysRules = readdirSync(rulesDir)
  .filter((entry) => entry.endsWith('.mdc'))
  .map((entry) => ({ entry, text: readFileSync(join(rulesDir, entry), 'utf8') }))
  .filter(({ text }) => /^alwaysApply:\s*true\s*$/m.test(frontmatter(text)));
for (const event of ['SessionStart', 'SubagentStart']) {
  let context = '';
  try {
    const out = execFileSync('sh', [join(root, 'hooks', 'rules-context.sh'), event], { env: { ...process.env, CLAUDE_PLUGIN_ROOT: root }, encoding: 'utf8' });
    const json = JSON.parse(out);
    if (json.hookSpecificOutput?.hookEventName !== event) flag('hooks/rules-context.sh', `${event}: hookEventName is ${JSON.stringify(json.hookSpecificOutput?.hookEventName)}`);
    context = json.hookSpecificOutput?.additionalContext ?? '';
  } catch (error) {
    flag('hooks/rules-context.sh', `${event}: ${error.message.split('\n')[0]}`);
    continue;
  }
  if (context.length > CONTEXT_BUDGET) flag('hooks/rules-context.sh', `${event}: ${context.length} characters of rules, over the ${CONTEXT_BUDGET} budget`);
  for (const { entry, text } of alwaysRules) {
    const body = text.slice(text.indexOf('\n---\n', 3) + 5).trim();
    if (!context.includes(body)) flag('hooks/rules-context.sh', `${event}: output is missing rules/${entry}`);
  }
}

// Codex ignores disable-model-invocation; only agents/openai.yaml keeps it from starting a skill on its own.
const OPENAI_YAML = '# Generated from disable-model-invocation in SKILL.md by scripts/check-platforms.mjs --write.\npolicy:\n  allow_implicit_invocation: false\n';
const write = process.argv.includes('--write');
const explicitOnly = new Set();
for (const dir of ['skills', 'templates']) {
  for (const entry of readdirSync(join(root, dir)).filter((e) => existsSync(join(root, dir, e, 'SKILL.md')))) {
    const yaml = join(dir, entry, 'agents', 'openai.yaml');
    const want = /^disable-model-invocation:\s*true\s*$/m.test(frontmatter(readFileSync(join(root, dir, entry, 'SKILL.md'), 'utf8')));
    if (want && dir === 'skills') explicitOnly.add(entry);
    const have = existsSync(join(root, yaml)) ? readFileSync(join(root, yaml), 'utf8') : null;
    if (want && have === OPENAI_YAML) continue;
    if (!want && have === null) continue;
    if (write) {
      if (want) {
        mkdirSync(join(root, dir, entry, 'agents'), { recursive: true });
        writeFileSync(join(root, yaml), OPENAI_YAML);
      } else rmSync(join(root, dir, entry, 'agents'), { recursive: true });
    } else flag(yaml, want ? 'missing or stale; run node scripts/check-platforms.mjs --write' : 'SKILL.md does not set disable-model-invocation: true; run node scripts/check-platforms.mjs --write');
  }
}

const [promptInput] = process.argv.slice(2).filter((arg) => arg !== '--write');
if (promptInput) {
  const listed = readFileSync(promptInput, 'utf8');
  const names = [
    ...readdirSync(join(root, 'skills')).filter((entry) => existsSync(join(root, 'skills', entry, 'SKILL.md'))),
    ...(existsSync(join(root, 'commands')) ? readdirSync(join(root, 'commands')).filter((e) => e.endsWith('.md')).map((e) => `source-command-${e.slice(0, -3)}`) : []),
  ];
  for (const skill of names) {
    const shown = listed.includes(`${name}:${skill}:`);
    if (explicitOnly.has(skill) && shown) flag(promptInput, `Codex lists ${name}:${skill} for implicit use despite agents/openai.yaml`);
    if (!explicitOnly.has(skill) && !shown) flag(promptInput, `Codex did not list ${name}:${skill}`);
  }
}

problems.forEach((p) => console.log(p));
process.exit(problems.length ? 1 : 0);
