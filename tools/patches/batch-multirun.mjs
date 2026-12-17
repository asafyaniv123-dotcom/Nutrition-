// usage: node tools/patches/batch-multirun.mjs [--reverse]   (Asaf, 17 Dec 21:45: batch 2 is 10 clips from two runs)
//   batch-page.mjs takes <run:n> beside <n>: a move from another run is read from THAT run's notes/clips/match, its key on the
//   page is '<w>-<n>' (w = the run without 'L-l100-'), and every run in the batch gets its own notes.decide_from pointing at this
//   one page, mapping only its own keys - so each run's decide stage reads the same click and produces only its moves.
import fs from 'node:fs';
const F = 'tools/sheets/batch-page.mjs', REV = process.argv.includes('--reverse');
let s = fs.readFileSync(F, 'utf8');
const P = [
 [`const notesF = path.join(OUT, 'notes.json'), notes = J('notes.json'), clips = J('08-clips.json'), match = J('04-match.json');`,
  `const notesF = path.join(OUT, 'notes.json'), notes = J('notes.json'), clips = J('08-clips.json'), match = J('04-match.json');
const RUNS = { [RUN]: { OUT, notesF, notes, clips, match } }, runOf = (r) => RUNS[r] || (RUNS[r] = (() => { const O = path.join(R, 'exercise-sheets', 'workouts', r, 'w'), j = (f) => JSON.parse(fs.readFileSync(path.join(O, f), 'utf8'));
  return { OUT: O, notesF: path.join(O, 'notes.json'), notes: j('notes.json'), clips: j('08-clips.json'), match: j('04-match.json') }; })());`],
 [`const ns = NS.split(',').map(Number), bad = [], items = [];
for (const n of ns) {
  const p = PI.find((x) => x.run === RUN && x.n === n), cl = clips.items.find((x) => x.n === n), m = match.items.find((x) => x.n === n);`,
  `const ns = NS.split(','), bad = [], items = [];
for (const tok of ns) {
  const [run, n] = tok.includes(':') ? [tok.split(':')[0], +tok.split(':')[1]] : [RUN, +tok], key = run === RUN ? String(n) : run.replace(/^L-l100-/, '') + '-' + n;
  const { notes, clips, match } = runOf(run);
  const p = PI.find((x) => x.run === run && x.n === n), cl = clips.items.find((x) => x.n === n), m = match.items.find((x) => x.n === n);`],
 [`  items.push({ n, his: h,`, `  items.push({ run, key, n, his: h,`],
 [`fs.copyFileSync(i.small, f); files.push(f); }`, `fs.copyFileSync(i.small, f); files.push(f); }`],
 [`const f = path.join(dir, \`b\${i.n}.mp4\`)`, `const f = path.join(dir, \`b\${i.key}.mp4\`)`],
 [`<video src="b\${i.n}.mp4"`, `<video src="b\${i.key}.mp4"`],
 [`NS=\${JSON.stringify(items.map((i) => String(i.n)))}`, `NS=\${JSON.stringify(items.map((i) => i.key))}`],
 [`notes.decide_from = { id: RUN, page: PAGE, page_at: at, map: Object.fromEntries(items.map((i) => [String(i.n), i.n])), batch: items.map((i) => i.n) };
fs.writeFileSync(notesF, JSON.stringify(notes, null, 1));`,
  `for (const [r, o] of Object.entries(RUNS)) { const mine = items.filter((i) => i.run === r); if (!mine.length) continue;
  o.notes.decide_from = { id: RUN, page: PAGE, page_at: at, map: Object.fromEntries(mine.map((i) => [i.key, i.n])), batch: mine.map((i) => i.n) };
  fs.writeFileSync(o.notesF, JSON.stringify(o.notes, null, 1)); }`],
];
for (const [a, b] of P) { const [x, y] = REV ? [b, a] : [a, b]; if (x === y) continue; const k = s.split(x).length - 1; if (k !== 1) { console.error('anchor x' + k + ': ' + x.slice(0, 70)); process.exit(1); } s = s.replace(x, () => y); }
fs.writeFileSync(F, s); console.log(REV ? 'reversed' : 'patched');
