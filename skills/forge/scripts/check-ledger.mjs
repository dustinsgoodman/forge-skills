#!/usr/bin/env node
// Checks forge's requirement ledger (references/requirement-ledger.md), a report that cites it, a worker report about to be relayed, or an arena verdict table.
// Usage:
//   node check-ledger.mjs <ledger.md>                    ledger shape: unique ids, quoted words, a closed row holds an artifact link
//   node check-ledger.mjs <ledger.md> --report <draft>   draft prints every row; with an open row it opens with "OPEN:" and never calls one optional
//   node check-ledger.mjs <ledger.md> --relay <report>   lists the words in a worker report that need a ledger row; fails while a row is open
//   node check-ledger.mjs --verdict <table.md>           arena table: every cell PASS or FAIL with a link, else NO VERDICT
// Prints one "<file>:<line>: <problem>" per finding. Exit 0 clean, 1 findings, 2 usage.
import { existsSync, readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const mode = args.find((a) => a === '--report' || a === '--relay' || a === '--verdict');
const files = args.filter((a) => a !== mode);
const [first, second] = files;
if (!mode && files.length !== 1) usage();
if ((mode === '--report' || mode === '--relay') && files.length !== 2) usage();
if (mode === '--verdict' && files.length !== 1) usage();
for (const file of files) if (!existsSync(file)) usage(`no such file: ${file}`);
function usage(message = 'usage: node check-ledger.mjs <ledger.md> [--report <draft.md> | --relay <report.md>] | --verdict <table.md>') {
  console.error(message);
  process.exit(2);
}

const problems = [];
const flag = (file, index, message) => problems.push(`${file}:${index + 1}: ${message}`);
const read = (file) => readFileSync(file, 'utf8').split('\n');
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
const isRow = (line) => /^\s*\|/.test(line) && !/^\s*\|(\s*:?-+:?\s*\|)+\s*$/.test(line);
const LINK = /\]\([^)\s]+\)|https?:\/\/\S+|`[^`\s]*\/[^`\s]+\.\w+`/;

if (mode === '--verdict') {
  const lines = read(first);
  const rows = lines.map((text, index) => ({ text, index })).filter((l) => isRow(l.text));
  if (rows.length < 2) flag(first, 0, 'NO VERDICT: the table has no scenario rows');
  const columns = rows[0] ? cells(rows[0].text).length : 0;
  if (rows[0] && columns < 3) flag(first, rows[0].index, 'NO VERDICT: the table needs one column per candidate, and at least two candidates');
  for (const { text, index } of rows.slice(1)) {
    const row = cells(text);
    if (row.length !== columns) flag(first, index, 'NO VERDICT: row has a different cell count than the header');
    row.slice(1).forEach((cell, k) => {
      if (!/^(PASS|FAIL)\b/.test(cell) || !LINK.test(cell)) flag(first, index, `NO VERDICT: scenario "${row[0]}", candidate "${cells(rows[0].text)[k + 1]}" is not PASS or FAIL with an artifact link`);
    });
  }
  finish();
}

const ledgerLines = read(first);
const STATUSES = ['open', 'closed', 'withdrawn'];
const HEADER = ['id', "user's words", 'owner', 'closing evidence required', 'status', 'evidence'];
const headerAt = ledgerLines.findIndex((l) => isRow(l));
if (headerAt < 0 || cells(ledgerLines[headerAt]).join('|') !== HEADER.join('|')) {
  flag(first, Math.max(headerAt, 0), `header must be | ${HEADER.join(' | ')} |`);
  finish();
}
const ledger = ledgerLines
  .map((text, index) => ({ text, index }))
  .filter((l) => l.index > headerAt && isRow(l.text))
  .map(({ text, index }) => ({ text, index, cell: cells(text) }));
if (!ledger.length) flag(first, headerAt, 'the ledger has no rows; every user turn adds one per explicit ask');
const seen = new Set();
for (const { index, cell } of ledger) {
  if (cell.length !== HEADER.length) {
    flag(first, index, `row has ${cell.length} cells, expected ${HEADER.length}`);
    continue;
  }
  const [id, words, owner, needed, status, evidence] = cell;
  if (!/^R\d+$/.test(id)) flag(first, index, `id "${id}" must look like R1`);
  else if (seen.has(id)) flag(first, index, `id ${id} appears twice`);
  seen.add(id);
  if (!/^"[^"]+"$/.test(words)) flag(first, index, `${id}: user's words must be the exact words in straight quotes`);
  if (!['worker', 'lead', 'user'].includes(owner)) flag(first, index, `${id}: owner must be worker, lead, or user`);
  if (!needed) flag(first, index, `${id}: name the closing evidence before work starts`);
  if (!STATUSES.includes(status)) flag(first, index, `${id}: status must be open, closed, or withdrawn`);
  if (status === 'closed' && !LINK.test(evidence)) flag(first, index, `${id}: a closed row needs an artifact link in evidence, never a worker's sentence`);
  if (status === 'withdrawn' && !/"[^"]+"/.test(evidence)) flag(first, index, `${id}: a withdrawn row needs the user's words in evidence`);
}
const open = ledger.filter((r) => r.cell[4] === 'open');

if (mode === '--report') {
  const draft = read(second);
  const text = draft.join('\n');
  for (const { cell, text: row } of ledger) {
    if (!text.includes(row.trim())) flag(second, 0, `the ledger is not printed verbatim: row ${cell[0]} is missing`);
  }
  if (open.length) {
    const lead = draft.filter((l) => l.trim() && !/^\*\*Status not moved:\*\*/.test(l))[0] ?? '';
    if (!lead.startsWith('OPEN:')) flag(second, 0, `${open.length} row(s) are open, so the first line must start with "OPEN:"`);
    draft.forEach((line, i) => {
      if (/^\s*\|/.test(line)) return;
      for (const { cell } of open) {
        if (new RegExp(`\\b${cell[0]}\\b`).test(line) && /\b(optional|follow-?up|later|if you want|nice to have)\b/i.test(line)) flag(second, i, `${cell[0]} is open and this line offers it as optional`);
      }
      if (/\bwant me to\b|\btell me if you want\b|\bstill open: decide whether\b/i.test(line)) flag(second, i, 'hands an open row back to the user; keep it and queue the worker action');
    });
  }
}

if (mode === '--relay') {
  const HITS = ['not run', 'not wired', 'not tested', 'no verdict', 'did not', 'blocked'];
  read(second).forEach((line, i) => {
    if (!open.length) return;
    for (const hit of HITS) {
      if (line.toLowerCase().includes(hit)) flag(second, i, `"${hit}": find its ledger row (${open.map((r) => r.cell[0]).join(', ')} open) and send the worker back this turn`);
    }
    if (/^\s*Status:\s*DONE\b/.test(line)) flag(second, i, `Status: DONE with ${open.map((r) => r.cell[0]).join(', ')} still open`);
  });
  if (open.length && !problems.length) flag(second, 0, `${open.map((r) => r.cell[0]).join(', ')} still open; a report with no hit does not close a row`);
}

finish();

function finish() {
  problems.forEach((p) => console.log(p));
  process.exit(problems.length ? 1 : 0);
}
