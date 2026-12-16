// node tools/sheets/test-libmatch.mjs [rev=81e49a8] - the library-wide match (workout-dups.mjs libMatch) on L-opex-puregym, against the
//   library and EX_DEMO of <rev> (81e49a8 = main as the duplicate check saw it on 16 Dec, before this run shipped anything). Asserts
//   the five moves that had a demo and were produced anyway are caught, prints the old name pass beside it, and lists everything
//   else the pass flags - a loose pass is only honest with its false alarms in view. Exit 1 if any of the five is missed.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { libMatch } from './workout-dups.mjs';
const rev = process.argv[2] || '81e49a8', show = (f) => execFileSync('git', ['show', rev + ':' + f], { maxBuffer: 1 << 28 }).toString('utf8');
const demoIds = (h) => { const m = h.match(/EX_DEMO=\{([^}]*)\}/); return m ? m[1].match(/x\d+/g) || [] : []; };
const demos = new Set([...demoIds(show('dev/index.html')), ...demoIds(show('index.html'))]);
const lib = JSON.parse(show('data/exercises.json')).exercises.map((e) => ({ ...e, where: rev, demo: demos.has(e.id) }));
const W = 'exercise-sheets/workouts/L-opex-puregym/w/', items = JSON.parse(fs.readFileSync(W + '04-match.json', 'utf8')).items;
const MUST = { 9: 'x68', 13: 'x370', 16: 'x186', 17: 'x56', 10: 'x344' };
const dups = JSON.parse(fs.readFileSync(W + 'dups.json', 'utf8')).items, mot = JSON.parse(fs.readFileSync(W + '06-motion.json', 'utf8')).items;
// before: what the run itself recorded - the duplicate check (dups.json) and the motion stage (06-motion.json) - for each of the five
let before = 0, after = 0, flagged = 0;
for (const it of items) {
  const lm = libMatch(it.label, it.kinds, lib), top = lm[0], must = MUST[it.n];
  const m = mot.find((x) => x.n === it.n) || {}, old = (dups[it.n] && dups[it.n].ref === must) || (m.status === 'exists' && m.ref === must);
  if (must) { before += old ? 1 : 0; after += lm.some((x) => x.ref === must) && top && top.ref === must ? 1 : 0; }
  if (top) flagged++;
  console.log(`${must ? (top && top.ref === must ? 'CAUGHT' : 'MISSED') : '      '} ${String(it.n).padStart(2)} ${it.label.slice(0, 44).padEnd(44)} -> ${top ? `${top.ref} ${top.en} (${top.heads.join(',') || '-'}; ${top.words.join(' ') || '-'}; kit ${top.kit_same ? 'same' : 'differs'})` : 'none'}${lm.length > 1 ? ` +${lm.length - 1}` : ''}`);
}
console.log(`\nthe five with a demo: caught before ${before}/5 (what the run recorded in dups.json and 06-motion.json), after ${after}/5 (libMatch, top answer). flagged ${flagged}/${items.length} of the list.`);
process.exit(after === 5 ? 0 : 1);
