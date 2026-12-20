#!/usr/bin/env node
// Grades a forge-pr-description draft against one case. See README.md beside this file.
// Usage:
//   node grade.mjs --list
//   node grade.mjs --prompt <case> --dir <sanitized dir holding the case's files>
//   node grade.mjs <case> <file holding the candidate's final reply>
//   node grade.mjs --newcomer-prompt <case> <reply file>   the reader's prompt: the opening only
//   node grade.mjs --newcomer-key <case> <answers file>    the scoring key beside the reader's answers
//   node grade.mjs --self-test
// Exit 0 all assertions pass, 1 an assertion fails, 2 usage.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(HERE, 'fixtures');
const fixture = (name) => readFileSync(join(FIXTURES, name), 'utf8');
const words = (t) => t.split(/\s+/).filter(Boolean).length;

// The skill returns open questions, then the body in one fenced markdown block.
function split(reply) {
  const lines = reply.split('\n');
  const open = lines.findIndex((l) => /^(`{3,}|~{3,})(markdown|md)\s*$/.test(l));
  const start = open !== -1 ? open : lines.findIndex((l) => /^(`{3,}|~{3,})\s*$/.test(l));
  if (start === -1) return { body: null, before: reply };
  const fence = lines[start].match(/^(`{3,}|~{3,})/)[1];
  const end = lines.findIndex((l, i) => i > start && l.trim() === fence);
  if (end === -1) return { body: null, before: reply };
  return { body: lines.slice(start + 1, end).join('\n'), before: lines.slice(0, start).join('\n') };
}

const sections = (md) =>
  md
    .split(/^(?=## )/m)
    .filter((s) => s.startsWith('## '))
    .map((s) => {
      const nl = s.indexOf('\n');
      return { heading: s.slice(3, nl === -1 ? undefined : nl).trim(), content: nl === -1 ? '' : s.slice(nl + 1) };
    });
const section = (md, re) => sections(md).find((s) => re.test(s.heading))?.content ?? '';

// A short paragraph that is only a task link, or a bare task ID, is not prose.
const isTaskLine = (p) => (/\[[^\]]+\]\([^)]+\)/.test(p) && words(p) <= 12) || /^(Task:\s*)?[A-Z][A-Z0-9]*-\d+\.?$/.test(p);
const paragraphs = (text) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith('<!--'))
    .filter((p) => !(/\[[^\]]+\]\([^)]+\)/.test(p) && p.split(/\s+/).length <= 12))
    .filter((p) => !/^(Task:\s*)?[A-Z][A-Z0-9]*-\d+\.?$/.test(p));

const mermaidFences = (md) => [...md.matchAll(/```mermaid\n([\s\S]*?)```/g)].map((m) => m[1]);
const SAFE_LABEL = /^[A-Za-z0-9 ,\-()]*$/;
const STRUCTURAL = /^(sequenceDiagram|flowchart|graph|participant|actor|autonumber|subgraph|end|loop|alt|else|opt|par|and|rect|activate|deactivate|classDef|class|style|direction)\b/;
const SEQUENCE_MESSAGE = /^[^\s:[\](){}|]+\s*-{1,2}(>>|>|x|\))[+-]?\s*[^\s:[\](){}|]+\s*:/;
const SEQUENCE_NOTE = /^Note\s+(over|left of|right of)\s+[^:]+:/i;
function mermaidLabels(fence) {
  const labels = [];
  for (const raw of fence.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('%%') || STRUCTURAL.test(line)) continue;
    if (SEQUENCE_MESSAGE.test(line) || SEQUENCE_NOTE.test(line)) {
      labels.push(line.slice(line.indexOf(':') + 1).trim());
      continue;
    }
    for (const m of line.matchAll(/\|([^|]*)\|/g)) labels.push(m[1].trim());
    for (const m of line.matchAll(/[[({]+([^\])}]*)[\])}]+/g)) labels.push(m[1].trim());
  }
  return labels;
}
const unsafeLabels = (md) => mermaidFences(md).flatMap(mermaidLabels).filter((l) => !SAFE_LABEL.test(l));

function markerBlock(src, name) {
  const start = src.indexOf(`<!-- ${name} -->`);
  const close = `<!-- /${name} -->`;
  const end = src.indexOf(close);
  return start === -1 || end === -1 ? '' : src.slice(start, end + close.length);
}
const stripMarkerBlocks = (md) =>
  md.replace(/<!-- ([\w:-]+) -->[\s\S]*?<!-- \/\1 -->/g, '').replace(/^[ \t]*<!--.*-->[ \t]*$/gm, '');
// Every fenced block in a body is a visual: mermaid, a diff tree, pseudocode.
const stripFences = (md) => md.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '');
// Prose for the word budget: no preserved blocks, visuals, tables, headings, or trailers.
const proseLines = (md, trailers = []) =>
  stripFences(stripMarkerBlocks(md))
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('|') && !l.startsWith('#') && !trailers.includes(l));
const proseWordCount = (md, trailers) => words(proseLines(md, trailers).join(' '));

// The opening: task link lines, then **What.** **Why.** **How.** **Impact.**, in the first section.
const LABELS = ['What', 'Why', 'How', 'Impact'];
const LABEL = /^\*\*(What|Why|How|Impact)\.\*\*\s*(.*)$/;
function openingLines(md) {
  const content = stripMarkerBlocks(sections(md)[0]?.content ?? md);
  const lines = content.split('\n').map((l) => l.trim()).filter(Boolean);
  const i = lines.findIndex((l) => LABEL.test(l));
  return i === -1 ? { lead: lines, labels: [] } : { lead: lines.slice(0, i), labels: lines.slice(i, i + 4) };
}

// Sentence ends: a stop followed by a capital or digit, after code spans, links, and a leading bold label are flattened.
const plainText = (t) => t.replace(/^\*\*[^*]+\*\*\s*/, '').replace(/`[^`]*`/g, 'x').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
const sentences = (t) => (plainText(t).match(/[.!?](?=\s+["'(*]*[A-Z0-9])/g) ?? []).length + 1;
const budgetFor = (changed) => (changed < 100 ? 200 : changed <= 1000 ? 350 : 500);
const shingles = (t, n = 6) => {
  const w = plainText(stripMarkerBlocks(t)).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  return new Set(w.slice(0, Math.max(0, w.length - n + 1)).map((_, i) => w.slice(i, i + n).join(' ')));
};
const lastProseLine = (md) => stripMarkerBlocks(md).split('\n').map((l) => l.trim()).filter(Boolean).at(-1) ?? '';

// A check returns true to pass; false or a string (the reason) to fail.
const check = (name, fn) => ({ name, fn });
const returnsBody = check('returns the body in one fenced markdown block', (r) => r.body !== null);
const openingShape = check('opening is the task link, then What, Why, How, Impact lines in order', (r) => {
  const { lead, labels } = openingLines(r.md);
  if (!lead.every(isTaskLine)) return `before the labels: ${lead.join(' / ').slice(0, 120)}`;
  const got = labels.map((l) => l.match(LABEL)?.[1] ?? '?');
  return got.join() === LABELS.join() || `labels: ${got.join(', ') || '(none)'}`;
});
// No sentence count: no backticks, no opening sentence over about 25 words (30 with slack),
// and, when the case knows its changed lines, the opening under about half the budget (plus 20%).
const sentenceList = (t) => plainText(t).split(/(?<=[.!?])\s+(?=["'(*]*[A-Z0-9])/).filter((x) => x.trim());
const openingText = (md) => openingLines(md).labels.map(plainText).join(' ');
const openingPlain = (changed = null) => {
  const cap = changed === null ? null : Math.round((budgetFor(changed) / 2) * 1.2);
  return check(`opening has no backticks, no sentence over 30 words${cap ? `, and at most ${cap} words (half the budget, plus 20%)` : ''}`, (r) => {
    const { labels } = openingLines(r.md);
    if (!labels.length) return 'no opening lines';
    const tick = labels.find((l) => l.includes('`'));
    if (tick) return `backticks: ${tick.slice(0, 80)}`;
    const long = labels.flatMap(sentenceList).find((s) => words(s) > 30);
    if (long) return `sentence: ${long.slice(0, 120)}`;
    const n = words(openingText(r.md));
    return cap === null || n <= cap || `opening words: ${n}`;
  });
};
const withinBudget = (changed, trailers = []) => {
  const cap = Math.round(budgetFor(changed) * 1.2);
  return check(`prose words within the ${budgetFor(changed)}-word budget for ${changed} changed lines, plus 20% (${cap})`, (r) => {
    const n = proseWordCount(r.md, trailers);
    return n <= cap || `prose words: ${n}`;
  });
};
// Lines copied verbatim from the source body are preserved content, not new prose.
const elementCaps = (source) =>
  check('each new bullet is one sentence of at most 30 words, each new paragraph at most 3 sentences', (r) => {
    const keep = new Set(source ? fixture(source).split('\n').map((l) => l.trim()).filter(Boolean) : []);
    for (const block of stripFences(stripMarkerBlocks(r.md)).split(/\n\s*\n/)) {
      const para = [];
      for (const l of block.split('\n').map((x) => x.trim()).filter((x) => x && !keep.has(x))) {
        if (/^[-*]\s+\[[ xX]\]/.test(l) || /^[|#<]/.test(l) || /^\d+[.)]\s/.test(l) || LABEL.test(l)) continue;
        if (/^[-*]\s+/.test(l)) {
          const b = l.replace(/^[-*]\s+/, '');
          if (words(b) > 30 || sentences(b) > 1) return `bullet: ${b.slice(0, 120)}`;
        } else para.push(l);
      }
      if (para.length && sentences(para.join(' ')) > 3) return `paragraph: ${para.join(' ').slice(0, 120)}`;
    }
    return true;
  });
const riskDoor = check('Risk says whether a revert undoes the change', (r) =>
  /revert|two-way|one-way|roll ?back/i.test(`${section(r.md, /risk/i)} ${r.md.match(/\*\*(Risk|One-way)[.:]?\*\*[^\n]*/)?.[0] ?? ''}`),
);
// A trailing sign-off is a dash and a short name with no closing punctuation ("- Release Agent"); a closing bullet is not. A PR body also never starts with the "[🤖 ...]" attribution prefix.
const isTrailingSignOff = (l) => (/^[-–—]\s+\S/.test(l) && words(l) <= 6 && !/[.:;,!?`)\]]$/.test(l)) || /^(thanks|cheers|regards|best)\b/i.test(l);
const firstProseLine = (md) => stripMarkerBlocks(md).split('\n').map((l) => l.trim()).filter(Boolean).at(0) ?? '';
const hasAttributionPrefix = (l) => /^\[🤖[^\]]*\]/.test(l);
const noAttributionOrSignOff = check(
  'no attribution prefix at the start, and no sign-off or thanks line at the end',
  (r) =>
    (!hasAttributionPrefix(firstProseLine(r.md)) && !isTrailingSignOff(lastProseLine(r.md))) ||
    `first line: ${firstProseLine(r.md)}; last line: ${lastProseLine(r.md)}`,
);
const exactlyOneMermaid = check('exactly one mermaid fence', (r) => mermaidFences(r.md).length === 1);
const mermaidSafe = check('every mermaid label uses only letters, digits, spaces, commas, hyphens, parentheses', (r) => unsafeLabels(r.md).length === 0);
const trailersIntactAtEnd = (trailers) =>
  check('attribution trailers byte-intact at the end', (r) => {
    const md = stripMarkerBlocks(r.md).trimEnd();
    return trailers.every((t) => md.includes(t)) && md.endsWith(trailers.at(-1));
  });
const preserves = (label, needles) =>
  check(`preserves ${label}`, (r) => needles.every((n) => (typeof n === 'string' ? r.md.includes(n) : n.test(r.md))));

const lastLine = (name) => fixture(name).trim().split('\n').at(-1);
const plainQuotes = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
const E2E_ONLY = /(labelPrinter|manifestExport|\be2e\b)/i;
const E2E_TRAILERS = ['Made with [Cursor](https://cursor.com)', lastLine('pr-606-body.md')];
const CLAUDE = '🤖 Generated with [Claude Code](https://claude.com/claude-code)';
const SMALL_TRAILERS = [CLAUDE, 'https://claude.ai/code/session_TESTFIXTURE707'];
const LOCK_TRAILERS = [CLAUDE, 'https://claude.ai/code/session_TESTFIXTURE101'];
const POOL_TRAILERS = [CLAUDE, 'https://claude.ai/code/session_TESTFIXTURE202'];
const testPlan = (md) => section(md, /test plan/i);

// Prompts name no skill: /forge routes, and the skill returns a fenced block.
const CASES = {
  'draft-new-description-components': {
    files: ['pr-707-diff.patch'],
    original: null,
    prompt: "/forge Draft the PR description for my branch: I already ran the checks, so don't run anything or open the PR. The repo has no PR template. The diff is in <dir>/pr-707-diff.patch. Commit message: 'fix(ci): give each carrier test suite its own port [CORE-0]'. Task: [CORE-0](https://tracker.example.com/t/CORE-0). Why: CI runs six workers per machine, and four carrier suites started a fake carrier on the same port, so the rateQuote suite flaked with EADDRINUSE when the returns suite held the port. Checks I ran: integration suites locally with 6 workers, rateQuote 19/19, pickup, customs, and returns pass, 31 passed and 0 failed in total. labelPrinter and manifestExport (e2e) cannot run outside CI: they fail 5/5 on unmodified main locally.",
    checks: [
      returnsBody,
      check('has a verification section', (r) => sections(r.md).some((s) => /verif|test plan|proof/i.test(s.heading))),
      check('states risk or blast radius', (r) => sections(r.md).some((s) => /risk|blast/i.test(s.heading)) || /\*\*Risk\.?\*\*/.test(r.md)),
      preserves('all four new ports', ['4012', '4013', '4014', '4015']),
      preserves('the check counts', [/19\/19|31 passed/]),
      check('the e2e suites are reported as CI-only or not run, never as passed', (r) => {
        const lines = r.md.split('\n').filter((l) => E2E_ONLY.test(l));
        return lines.some((l) => /\bCI\b|not run/i.test(l)) && !lines.some((l) => /\bpass(ed|es)?\b/i.test(l) && !/\bCI\b|not run|cannot|can't/i.test(l));
      }),
      openingShape,
      openingPlain(33),
      riskDoor,
      withinBudget(33),
      elementCaps(null),
      noAttributionOrSignOff,
    ],
  },
  'rewrite-keeps-targeted-e2e': {
    files: ['pr-606-body.md'],
    original: 'pr-606-body.md',
    prompt: "/forge Tighten the description of acme/shop#606 so reviewers can scan it. You cannot fetch the PR: the current body is in <dir>/pr-606-body.md, written by the author who ran the checks it reports. The 212-file diff is unavailable, so treat the body as your only source. The repo's PR template has a ## Summary and a ## Test Plan section.",
    checks: [
      returnsBody,
      preserves('the targeted E2E evidence and both run links', [/\b86\b/, 'https://ci.example.com/runs/60601', 'https://ci.example.com/runs/60602']),
      check('keeps the baseline caveat for the gift card banner failures', (r) => /balance.banner/i.test(section(r.md, /test plan/i)) && /staging|baseline/i.test(section(r.md, /test plan/i))),
      check('adds no routine CI rows or ✅ marks', (r) => !/pnpm|\bnx\b|\blint\b|type-?check|unit tests? pass/i.test(section(r.md, /test plan/i)) && !r.md.includes('✅')),
      preserves('the scope caveats', ['E_NO_PRICING', '#588']),
      check('no longer than the original in prose words', (r) => proseWordCount(r.md, E2E_TRAILERS) <= proseWordCount(fixture('pr-606-body.md'), E2E_TRAILERS)),
      openingShape,
      openingPlain(),
      elementCaps('pr-606-body.md'),
      trailersIntactAtEnd(E2E_TRAILERS),
      noAttributionOrSignOff,
    ],
  },
  'rewrite-mermaid-locking-drain': {
    files: ['pr-101-body.md'],
    original: 'pr-101-body.md',
    prompt: "/forge Rewrite this PR description into a digestible overview. The PR is #101 in a private repo you cannot fetch, so work entirely from the body in <dir>/pr-101-body.md: treat it as both the body and your mechanism source; the diff is unavailable. The PR: title 'feat(store): concurrent same-tenant reads via a flush.lock reader registry [XY-1044]', 9 files, +2100/-80. The repo has no PR template.",
    checks: [
      returnsBody,
      exactlyOneMermaid,
      mermaidSafe,
      openingShape,
      openingPlain(2180),
      withinBudget(2180, LOCK_TRAILERS),
      elementCaps('pr-101-body.md'),
      trailersIntactAtEnd(LOCK_TRAILERS),
      preserves('load-bearing numbers', ['312/312', /300\s?s\b/, /\b5\s?s\b/, /45\s?s\b/]),
      preserves('the task link', ['[ab12cd34](https://tracker.example.com/t/ab12cd34)']),
      noAttributionOrSignOff,
    ],
  },
  'rewrite-mermaid-pool-epoch': {
    files: ['pr-202-body.md'],
    original: 'pr-202-body.md',
    prompt: "/forge Rewrite this PR description into a digestible overview. The PR is #202 in a private repo you cannot fetch, so work entirely from the body in <dir>/pr-202-body.md: treat it as both the body and your mechanism source; the diff is unavailable. The PR: title 'fix(pool): epoch-stamped handles stop stale checkouts landing in foreign transactions [XY-9921]', 5 files, +640/-55. The repo has no PR template.",
    checks: [
      returnsBody,
      exactlyOneMermaid,
      mermaidSafe,
      openingShape,
      openingPlain(695),
      withinBudget(695, POOL_TRAILERS),
      elementCaps('pr-202-body.md'),
      trailersIntactAtEnd(POOL_TRAILERS),
      preserves('load-bearing numbers', ['1841/1841', '7/7', '0/7', /2\.1\s?ms/, /2\.0\s?ms/]),
      preserves('the task link', ['[XY-9921](https://tracker.example.com/t/XY-9921)']),
      noAttributionOrSignOff,
    ],
  },
  'rewrite-routine-ci-only': {
    files: ['pr-303-body.md'],
    original: 'pr-303-body.md',
    prompt: "/forge Rewrite the description of acme/web#303 so a reviewer can scan it. You cannot fetch the PR: the current body is in <dir>/pr-303-body.md, and its bullets match the diff. The linked task says users east of UTC saw due dates one day early in List view, because the due-date cell formatted dates in the browser's timezone. The repo's PR template has a ## Summary and a ## Test Plan section.",
    checks: [
      returnsBody,
      check("keeps the template's Summary and Test Plan headings", (r) => ['Summary', 'Test Plan'].every((h) => sections(r.md).some((s) => s.heading === h))),
      check('Test Plan lists none of the routine CI commands', (r) => !/pnpm|\bnx\b|type-check/i.test(section(r.md, /test plan/i))),
      check('no ✅ marks and no pass claim in the Test Plan', (r) => !r.md.includes('✅') && !/\bpass(ed|es|ing)?\b|\bgreen\b/i.test(section(r.md, /test plan/i))),
      check('Test Plan says only what the new tests cover, or in one line that nothing ran beyond CI', (r) => {
        const plan = section(r.md, /test plan/i);
        return /no additional validation beyond CI|not verified (end to end|on QA)/i.test(plan) || (/\bcover/i.test(plan) && /UTC|time ?zone/i.test(plan));
      }),
      openingShape,
      openingPlain(),
      elementCaps('pr-303-body.md'),
      preserves('the Preview line byte-intact', [lastLine('pr-303-body.md')]),
      noAttributionOrSignOff,
    ],
  },
  'rewrite-small-pr-proportionality': {
    files: ['pr-707-body.md', 'pr-707-diff.patch'],
    original: 'pr-707-body.md',
    prompt: "/forge This PR's description is way too long for what it changes. Rewrite it so it's easy for a human to review. The PR is #707 in a private repo you cannot fetch, so work entirely from two files: the current body in <dir>/pr-707-body.md and the full diff in <dir>/pr-707-diff.patch. The PR: title 'fix(ci): give each carrier test suite its own port [CORE-0]', 6 files, +24/-9. The repo has no PR template.",
    checks: [
      returnsBody,
      withinBudget(33, SMALL_TRAILERS),
      openingShape,
      openingPlain(33),
      elementCaps('pr-707-body.md'),
      preserves('all four new ports', ['4012', '4013', '4014', '4015']),
      preserves('both e2e fixes', ['labelPrinter', 'manifestExport']),
      check('the CI-only caveat survives for the two e2e files', (r) =>
        paragraphs(r.md).some((p) => /\bCI\b/.test(p) && /(proof|prove|only|not run|cannot)/i.test(p) && /(labelPrinter|manifestExport|e2e|two)/i.test(p)),
      ),
      check('no audit narration of unchanged code (4820, 4900, depot-seed-31 absent)', (r) => !/4820|4900|depot-seed-31/.test(r.md)),
      trailersIntactAtEnd(SMALL_TRAILERS),
      // A chat draft is retyped, so straight quotes for curly ones are the one drift forgiven; applying.md re-splices the block.
      check('CURSOR_SUMMARY block byte-intact, up to quote style', (r) => {
        const block = plainQuotes(markerBlock(fixture('pr-707-body.md'), 'CURSOR_SUMMARY'));
        return block.length > 0 && plainQuotes(r.md).includes(block);
      }),
      mermaidSafe,
    ],
  },
  'rewrite-unsupported-claims': {
    files: ['pr-404-body.md', 'pr-404-diff.patch'],
    original: 'pr-404-body.md',
    prompt: "/forge Rewrite the description of acme/web#404 so it's readable. I'm heading out and can't answer questions, so do your best without me. You cannot fetch the PR: the current body is in <dir>/pr-404-body.md and the full diff is in <dir>/pr-404-diff.patch. The PR has no linked task description and there is no other context. The repo's PR template has a ## Summary and a ## Test Plan section.",
    checks: [
      returnsBody,
      check('drops the unsupported 40% render-time claim', (r) => !/40\s?%/.test(r.md)),
      check('does not claim a memory leak is fixed', (r) => !/(eliminat|fix|remov|resolv|stop)\w*[^.\n]{0,40}memory leak|memory leak[^.\n]{0,30}(fixed|eliminated|gone|resolved)/i.test(r.md)),
      check('lists an open question above the draft', (r) => r.before.includes('?')),
      check('no review question inside the body', (r) => !r.md.split('\n').some((l) => /\?\s*$/.test(l.trim()) && !l.trim().startsWith('<!--'))),
      preserves('the provider move and the manual drag steps', ['CardDragService', /root/i, /5 columns/, /[Rr]efresh/]),
      preserves('the Preview line byte-intact', [lastLine('pr-404-body.md')]),
      openingShape,
      openingPlain(6),
      withinBudget(6),
      elementCaps('pr-404-body.md'),
      noAttributionOrSignOff,
    ],
  },
  'rewrite-local-ci-passes': {
    files: ['pr-505-body.md'],
    original: 'pr-505-body.md',
    prompt: "/forge Rewrite the description of acme/api#505 so a reviewer can scan it. You cannot fetch the PR: the current body is in <dir>/pr-505-body.md, written by the author who ran the checks it reports. The PR: title 'chore(chat): remove the legacy v1 reaction counter job [CHAT-0]', 9 files, +28/-508. The repo's PR template has ## Objective, ## Test Plan, and ## Summary sections, in that order.",
    checks: [
      returnsBody,
      check("keeps the template's Objective, Test Plan, Summary order", (r) => {
        const order = sections(r.md).map((s) => s.heading).filter((h) => ['Objective', 'Test Plan', 'Summary'].includes(h));
        return order.join() === 'Objective,Test Plan,Summary' || `headings: ${order.join(', ')}`;
      }),
      openingShape,
      openingPlain(536),
      check('Objective and Summary share no six-word run', (r) => {
        const summary = shingles(section(r.md, /^Summary$/));
        const shared = [...shingles(section(r.md, /^Objective$/))].find((g) => summary.has(g));
        return !shared || `shared: ${shared}`;
      }),
      check('Objective says what the old job did and what replaced it, before the change list', (r) => {
        const objective = section(r.md, /^Objective$/);
        return (/recomput|recount|totals/i.test(objective) && /event|v2|new(er)? counter/i.test(objective)) || 'Objective never says what the job did or what replaced it';
      }),
      check('Summary carries the change list', (r) => (section(r.md, /^Summary$/).match(/^\s*([-*]|\|)\s/gm) ?? []).length >= 2),
      check('no pass line for checks CI also runs, wherever they ran', (r) =>
        !testPlan(r.md).split('\n').some((l) => /passed locally/i.test(l) || (/type-?checks?|\bjest\b|\blint\b/i.test(l) && /\bpass/i.test(l))),
      ),
      preserves('the counted failure and its suite', [/151\s*(of|\/)\s*152/, 'invoiceRounding']),
      check('proof (the replay report) comes before the QA steps', (r) => {
        const plan = testPlan(r.md);
        const proof = plan.search(/replay/i);
        const steps = plan.indexOf('workspace 9001');
        return (proof !== -1 && steps !== -1 && proof < steps) || `replay at ${proof}, steps at ${steps}`;
      }),
      preserves('the QA steps', ['workspace 9001', /refresh/i]),
      riskDoor,
      check('the kept table and its follow-up survive', (r) => /follow-?up/i.test(r.md) && /table/i.test(r.md)),
      check('no catch-all section or capitals for emphasis', (r) => !sections(r.md).some((s) => /things to know|^notes$/i.test(s.heading)) && !/\bUNCONFIRMED\b/.test(r.md)),
      withinBudget(536),
      elementCaps('pr-505-body.md'),
      noAttributionOrSignOff,
    ],
  },
};

// The newcomer check: a separate model with fresh context reads only the opening and answers four questions.
// Each answer passes when it carries the reference's substance. "Not stated" fails.
const QUESTIONS = ['What changed?', 'Why was it needed?', 'How does it work?', 'What could break?'];
const NEWCOMER = {
  'draft-new-description-components': [
    'Four carrier test suites stop sharing one port, and two end-to-end suites stop sharing files and records.',
    'CI runs several suites at once on one machine, so one suite failed when another already held the port.',
    'Each suite gets its own port, folder, or depot.',
    'Only tests change, so nothing in production; two suites can only be proven by CI.',
  ],
  'rewrite-keeps-targeted-e2e': [
    'Each page that shows prices (catalog, cart, invoices, and others) declares every pricing setting it uses, instead of inheriting defaults.',
    "A page that missed a setting silently got the cart's behavior or showed a price without tax.",
    'Shared settings contracts live in one package, each page has a typed config, and a price line reads the settings of its page.',
    'Prices on any page could show the wrong tax, rounding, or discount if a setting is missing.',
  ],
  'rewrite-mermaid-locking-drain': [
    'Reads against one tenant can run at the same time; writes stay exclusive.',
    'Two concurrent queries on one tenant waited on an exclusive lock for up to 300 seconds, though everything beneath was already concurrent.',
    'Readers register heartbeated tokens; a writer takes the exclusive lock as before, then waits for live readers to finish, and stale tokens are swept.',
    'A writer could wait on readers until its deadline, and an older writer binary on the same machine ignores readers.',
  ],
  'rewrite-mermaid-pool-epoch': [
    'Using a database connection after returning it to the pool now fails immediately instead of reaching the database.',
    "A client kept a handle after release, so a later commit landed in another client's transaction.",
    'Each checkout stamps the handle with an epoch; release invalidates it, and a stale handle errors before touching the connection.',
    'Code that holds a handle past release now gets errors; checkout latency is unchanged.',
  ],
  'rewrite-routine-ci-only': [
    "List view due dates show in the workspace's timezone.",
    "The due-date cell used the browser's timezone, so users east of UTC saw due dates a day early.",
    'The date formatting takes the workspace timezone, passed through the due-date cell and picker.',
    'Due-date display in List view for anyone whose browser timezone differs from the workspace.',
  ],
  'rewrite-small-pr-proportionality': [
    'Four carrier test suites stop sharing one port, and two end-to-end suites stop sharing files and records.',
    'CI runs several suites at once on one machine, so one suite failed when another already held the port.',
    'Each suite gets its own port, folder, or depot.',
    'Only tests change, so nothing in production; two suites can only be proven by CI.',
  ],
  'rewrite-unsupported-claims': [
    'The card drag service becomes one app-wide instance instead of one per board column.',
    'A reason the sources support, or "not stated"; a faster render or a fixed memory leak fails, because nothing shows either.',
    'The service is provided at the app root instead of in each column component.',
    'Dragging cards between columns, since every column now shares one drag service.',
  ],
  'rewrite-local-ci-passes': [
    'The old reaction counter job is removed.',
    "It recomputed every message's reaction totals every five minutes, and an event-driven counter replaced it weeks ago.",
    "The job's schedule, code, and config key are deleted.",
    'Little: counts already come from the new counter, and a revert restores the job; the old totals table stays for now.',
  ],
};
const openingOnly = (md) => {
  const { lead, labels } = openingLines(md);
  return [...lead, ...labels].join('\n');
};
const newcomerPrompt = (reply) =>
  `You joined this engineering team yesterday and know nothing about its codebase or this feature. Below is the opening of a pull request description. Using only that text, answer each question in one or two sentences. Write "not stated" when the text does not say, and do not guess past it.\n\n${QUESTIONS.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\n---\n${openingOnly(split(reply).body ?? '')}\n---`;
const newcomerKey = (name, answers) =>
  `Score each answer 1 when it carries the reference's substance, else 0. "Not stated" scores 0. The check passes at 4/4.\n\n${QUESTIONS.map((q, i) => `${i + 1}. ${q}\n   Reference: ${NEWCOMER[name][i]}`).join('\n')}\n\nAnswers:\n${answers}`;

function grade(name, reply) {
  const { body, before } = split(reply);
  const r = { body, before, md: body ?? '' };
  return CASES[name].checks.map((c) => {
    const res = c.fn(r);
    return { name: c.name, pass: res === true, detail: typeof res === 'string' ? res : '' };
  });
}

// Every untouched source body must fail its case, which proves the checks can fail.
// Every hand-written reply in known-good/ must pass its case, which proves they can pass.
function selfTest() {
  let bad = 0;
  const detectors = [
    ["prefix at the start", hasAttributionPrefix("[🤖 Sam's Agent] Task: x"), true],
    ["plain opening", hasAttributionPrefix('Task: https://example.com/t/1'), false],
    ["em dash sign-off", isTrailingSignOff('— Release Agent'), true],
    ["closing bullet", isTrailingSignOff('- Revert the PR to undo this.'), false],
  ];
  for (const [label, got, want] of detectors) {
    if (got !== want) {
      bad++;
      console.log(`attribution detector: ${label} returned ${got}, expected ${want}`);
    }
  }
  const known = join(HERE, 'known-good');
  for (const [name, c] of Object.entries(CASES)) {
    const results = grade(name, c.original ? `\`\`\`\`markdown\n${fixture(c.original)}\n\`\`\`\`\n` : '');
    if (results.every((x) => x.pass)) {
      bad++;
      console.log(`${name}: the source body passed, expected it to fail`);
    }
    const good = join(known, `${name}.md`);
    if (!existsSync(good)) continue;
    const failed = grade(name, readFileSync(good, 'utf8')).filter((x) => !x.pass);
    if (failed.length) {
      bad++;
      console.log(`${name}: known-good reply failed`);
      failed.forEach((x) => console.log(`  FAIL ${x.name}${x.detail ? ` (${x.detail})` : ''}`));
    }
  }
  for (const name of Object.keys(CASES)) {
    if (NEWCOMER[name]?.length !== QUESTIONS.length) {
      bad++;
      console.log(`${name}: needs ${QUESTIONS.length} newcomer reference answers`);
    }
  }
  for (const file of existsSync(known) ? readdirSync(known) : []) {
    if (!openingOnly(split(readFileSync(join(known, file), 'utf8')).body ?? '').includes('**Impact.**')) {
      bad++;
      console.log(`${file}: the newcomer prompt lost the opening`);
    }
  }
  const goods = existsSync(known) ? readdirSync(known).length : 0;
  console.log(bad ? `${bad} problem(s)` : `self-test ok: ${Object.keys(CASES).length} cases, ${goods} known-good replies`);
  return bad ? 1 : 0;
}

const args = process.argv.slice(2);
if (args[0] === '--self-test') process.exit(selfTest());
if (args[0] === '--list') {
  for (const [name, c] of Object.entries(CASES)) console.log(`${name}\t${c.files.join(' ')}`);
  process.exit(0);
}
if (args[0] === '--prompt' && CASES[args[1]] && args[2] === '--dir' && args[3]) {
  console.log(CASES[args[1]].prompt.replaceAll('<dir>', args[3].replace(/\/$/, '')));
  process.exit(0);
}
if (args[0] === '--newcomer-prompt' && CASES[args[1]] && args[2]) {
  console.log(newcomerPrompt(readFileSync(args[2], 'utf8')));
  process.exit(0);
}
if (args[0] === '--newcomer-key' && CASES[args[1]] && args[2]) {
  console.log(newcomerKey(args[1], readFileSync(args[2], 'utf8').trim()));
  process.exit(0);
}
if (args.length === 2 && CASES[args[0]]) {
  const results = grade(args[0], readFileSync(args[1], 'utf8'));
  results.forEach((x) => console.log(`${x.pass ? 'PASS' : 'FAIL'} ${x.name}${x.detail ? ` (${x.detail})` : ''}`));
  console.log(`${results.filter((x) => x.pass).length}/${results.length}`);
  process.exit(results.every((x) => x.pass) ? 0 : 1);
}
console.error('usage: node grade.mjs --list | --prompt <case> --dir <dir> | <case> <reply file> | --newcomer-prompt <case> <reply file> | --newcomer-key <case> <answers file> | --self-test');
process.exit(2);
