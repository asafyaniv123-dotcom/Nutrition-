// node tools/add-patterns.mjs [--check|--undo] - the movement pattern as a field of the library (Asaf, 16 Dec: "add to every exercise
//   a movement-pattern field the generator can use"). Each row of data/exercises.json gets pt = its pattern from
//   exercise-sheets/patterns.json (the bridge session's record: an explicit tag, a per-exercise answer, the family default,
//   isolation / mobility), one of the 11 words of tools/sheets/workout-dups.mjs PATTERNS. Written right after f (the family).
//   --check: every row has a pt from the vocabulary and it agrees with patterns.json (exit 1 otherwise) - run it after the library
//   grows. --undo: takes every pt out again (the reversal test: apply then undo returns the file byte for byte).
//   After either, `node tools/split-exercises.mjs` carries it into exercises-core.json (the core keeps every field but sl).
import fs from 'node:fs';
const F = 'data/exercises.json', P = JSON.parse(fs.readFileSync('exercise-sheets/patterns.json', 'utf8'));
const VOC = P.vocabulary, PT = Object.fromEntries(Object.entries(P.exercises).map(([id, x]) => [id, x.pt]));
const raw = fs.readFileSync(F, 'utf8'), J = JSON.parse(raw);
if (JSON.stringify(J) !== raw) throw new Error(F + ' is not in its one-line form - refusing to rewrite it');
const bad = [];
if (process.argv.includes('--check')) {
  for (const e of J.exercises) { if (!VOC[e.pt]) bad.push(e.id + ' no pattern'); else if (PT[e.id] && PT[e.id] !== e.pt) bad.push(e.id + ' ' + e.pt + ' vs ' + PT[e.id]); }
  if (bad.length) { console.error(bad.length + ' rows: ' + bad.slice(0, 20).join(', ')); process.exit(1); }
  console.log('every one of ' + J.exercises.length + ' exercises has its movement pattern'); process.exit(0);
}
const undo = process.argv.includes('--undo');
J.exercises = J.exercises.map((e) => {
  const { pt, ...rest } = e; if (undo) return rest;
  const v = PT[e.id]; if (!VOC[v]) { bad.push(e.id); return e; }
  const o = {}; for (const [k, x] of Object.entries(rest)) { o[k] = x; if (k === 'f') o.pt = v; }
  if (!('pt' in o)) o.pt = v; return o;
});
if (bad.length) throw new Error('no pattern in patterns.json for ' + bad.join(', '));
fs.writeFileSync(F, JSON.stringify(J));
console.log((undo ? 'removed' : 'set') + ' pt on ' + J.exercises.length + ' exercises');
