#!/usr/bin/env node
// Lints a forge plan (references/plan-template.md) before it is posted.
// Usage: node check-plan.mjs <plan.md>
// Prints one "<file>:<line>: <problem>" per finding. Exit 0 clean, 1 findings, 2 usage.
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('usage: node check-plan.mjs <plan.md>');
  process.exit(2);
}
const lines = readFileSync(file, 'utf8').split('\n');
const problems = [];
const flag = (index, message) => problems.push(`${file}:${index + 1}: ${message}`);

const SECTIONS = ['Problem', 'Approach', 'Files and areas', 'Scope', 'PRs', 'Risks', 'Verification', 'Builder', 'Open questions', 'Sources'];
const SCOPE_KEYS = ['Repos', 'Base branch', 'Ticket ID', 'Change kind', 'Verification surface', 'Deploy dependency', 'Contract change', 'UI change', 'Risk', 'Out of scope'];
const CHANGE_KINDS = ['bug fix', 'visual-only bug fix', 'behavior change', 'new feature', 'copy-only', 'style-only', 'refactor'];
const STATUSES = [/^Proceeding \(risk (low|medium)\)$/, /^Under adversarial review$/, /^Waiting on the user$/];
const VAGUE_PASS = /^(it )?(works|looks (right|good|fine)|no regressions?)\b/i;

let inFence = false;
lines.forEach((line, i) => {
  if (line.trimStart().startsWith('```')) inFence = !inFence;
  if (/[\u2013\u2014]/.test(line)) flag(i, 'long dash; use a period or a comma');
  if (/[\u2018\u2019\u201c\u201d]/.test(line)) flag(i, 'curly quote; use straight quotes');
  const prose = inFence ? '' : line.replace(/`[^`]*`/g, '');
  if (/<[a-zA-Z][^<>]*>/.test(prose)) flag(i, 'unfilled placeholder');
});

const heading = lines.findIndex((l) => l.trim() !== '');
const headingMatch = /^## Plan v(\d+) for ((?:[\w.-]+\/[\w.-]+)?#\d+|[A-Za-z0-9][\w-]*): \S/.exec(lines[heading] ?? '');
if (!headingMatch) flag(Math.max(heading, 0), 'first line must be "## Plan v<N> for <TASK-ID>: <task name>"');
const version = headingMatch ? Number(headingMatch[1]) : 0;

const statusIndex = lines.findIndex((l) => l.startsWith('Status: '));
if (statusIndex < 0) flag(0, 'missing "Status: " line');
else if (!STATUSES.some((re) => re.test(lines[statusIndex].slice(8).trim()))) flag(statusIndex, 'Status must be Proceeding (risk low|medium), Under adversarial review, or Waiting on the user');
if (version > 1 && !lines.some((l) => /^Replaces v\d+\. Changed: \S/.test(l))) flag(statusIndex, `v${version} needs a "Replaces v${version - 1}. Changed: ..." line`);

const found = [];
lines.forEach((line, i) => {
  const m = /^### (.+)$/.exec(line);
  if (m) found.push({ name: m[1].trim(), index: i });
});
const names = found.map((s) => s.name);
SECTIONS.forEach((name) => {
  if (!names.includes(name)) flag(lines.length - 1, `missing section "### ${name}"`);
});
const order = names.filter((n) => SECTIONS.includes(n));
if (order.join('|') !== SECTIONS.filter((n) => order.includes(n)).join('|')) flag(found[0]?.index ?? 0, `sections out of order; expected ${SECTIONS.join(', ')}`);
names.filter((n) => !SECTIONS.includes(n)).forEach((n) => flag(found.find((s) => s.name === n).index, `unknown section "### ${n}"`));

const body = (name) => {
  const at = found.findIndex((s) => s.name === name);
  if (at < 0) return [];
  const end = found[at + 1]?.index ?? lines.length;
  return lines.slice(found[at].index + 1, end).map((text, k) => ({ text, index: found[at].index + 1 + k }));
};

const scope = new Map();
body('Scope').forEach(({ text, index }) => {
  const m = /^- ([^:]+): (.*)$/.exec(text);
  if (m) scope.set(m[1].trim(), { value: m[2].trim(), index });
});
SCOPE_KEYS.forEach((key) => {
  if (!scope.has(key)) flag(found.find((s) => s.name === 'Scope')?.index ?? 0, `Scope is missing "- ${key}: "`);
});
const ticket = scope.get('Ticket ID');
if (ticket && headingMatch && ticket.value !== headingMatch[2]) flag(ticket.index, `Ticket ID ${ticket.value} does not match the heading's ${headingMatch[2]}`);
const kind = scope.get('Change kind');
if (kind && !CHANGE_KINDS.includes(kind.value)) flag(kind.index, `Change kind must be one of: ${CHANGE_KINDS.join(', ')}`);
const ui = scope.get('UI change');
if (ui) {
  const m = /^(meaningful|non-visual): \S|^no UI in the changed repos$/.exec(ui.value);
  if (!m) flag(ui.index, 'UI change must be "meaningful: <rule matched>", "non-visual: <why>", or "no UI in the changed repos"');
}
const risk = scope.get('Risk');
if (risk) {
  const m = /^(low|medium|high)(: (.+))?$/.exec(risk.value);
  if (!m) flag(risk.index, 'Risk must be low, medium, or "high: <boxes ticked>"');
  else if (m[1] === 'high' && !m[3]) flag(risk.index, 'high Risk must name the checklist boxes ticked');
  else if (statusIndex >= 0) {
    const status = lines[statusIndex];
    const proceeding = /Proceeding \(risk (low|medium)\)/.exec(status);
    if (m[1] === 'high' && proceeding) flag(statusIndex, 'a high risk plan cannot have Status Proceeding');
    if (m[1] !== 'high' && !proceeding) flag(statusIndex, `a ${m[1]} risk plan has Status "Proceeding (risk ${m[1]})"`);
    if (proceeding && proceeding[1] !== m[1]) flag(statusIndex, `Status says risk ${proceeding[1]} but Scope says ${m[1]}`);
  }
}

const prLines = body('PRs').filter(({ text }) => /^\d+\. /.test(text));
prLines.forEach(({ text, index }) => {
  if (!/Opens after: \S/.test(text)) flag(index, 'each PR line needs "Opens after: <none | PR n merges | PR n opens, stacked on PR n | PR n opens, draft until PR n is deployed>"');
});
const verification = body('Verification');
if (prLines.length > 1) {
  prLines.forEach(({ text }) => {
    const n = /^(\d+)\./.exec(text)[1];
    if (!verification.some((v) => v.text.startsWith(`#### PR ${n}: `))) flag(found.find((s) => s.name === 'Verification').index, `Verification needs a "#### PR ${n}: " subsection`);
  });
}

const checks = verification.filter(({ text }) => /^- \[[ x]\] /.test(text));
if (found.some((s) => s.name === 'Verification') && checks.length === 0) flag(found.find((s) => s.name === 'Verification').index, 'Verification has no "- [ ] <check>. How: ... Pass when: ..." lines');
checks.forEach(({ text, index }) => {
  if (!/ How: \S/.test(text)) flag(index, 'check needs "How: <exact command, skill, or browser steps>"');
  const pass = / Pass when: (.+)$/.exec(text);
  if (!pass) flag(index, 'check needs "Pass when: <one observable result>"');
  else if (VAGUE_PASS.test(pass[1].trim())) flag(index, 'Pass when must name something someone can see, not "works" or "no regressions"');
});

const builder = body('Builder').map((b) => b.text).join(' ');
if (found.some((s) => s.name === 'Builder') && !/Model: \S.*, because \S/.test(builder)) flag(found.find((s) => s.name === 'Builder').index, 'Builder needs "Model: <model slug>, because <reason>"');

problems.forEach((p) => console.log(p));
process.exit(problems.length ? 1 : 0);
