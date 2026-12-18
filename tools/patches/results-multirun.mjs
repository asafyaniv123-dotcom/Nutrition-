// usage: node tools/patches/results-multirun.mjs [--reverse]   (17-18 Dec: batch 2's results come from two runs, one page)
//   results-swipe.mjs takes <run:n> beside <n>: that card reads ITS run's notes/clips/match and its media folder, and its key on the
//   page is '<w>-<n>' (w = the run without 'L-l100-'), the same key the batch page used - so his swipe on w1-17 is told apart
//   from w2's 17. --checks and --names are keyed by that same card key.
import fs from 'node:fs';
const F = 'tools/sheets/results-swipe.mjs', REV = process.argv.includes('--reverse');
let s = fs.readFileSync(F, 'utf8');
const P = [
 [`const cards = NS.split(',').map(Number).map((n) => {
  const m = match.items.find((x) => x.n === n), cl = clips.items.find((x) => x.n === n), h = (notes.his_n || {})[n], nm = names[h] || {}, ck = checks[n] || {};
  const ours = put(ck.loop || path.join(WK, 'p' + n, 'loop.mp4'), \`r\${n}.mp4\`), hers = put(cl.small, \`h\${n}.mp4\`), was = ck.was ? put(ck.was, \`w\${n}.mp4\`) : null;   // results-alt-loop.mjs
  return { id: String(n),`,
  `const runOf = (r) => { if (r === RUN) return { notes, clips, match, WK }; const O = path.join(process.cwd(), 'exercise-sheets', 'workouts', r, 'w'), j = (f) => JSON.parse(fs.readFileSync(path.join(O, f), 'utf8'));
  return { notes: j('notes.json'), clips: j('08-clips.json'), match: j('04-match.json'), WK: path.join(process.env.TEMP, 'yt-' + r, 'w') }; };
const cards = NS.split(',').map((tok) => {
  const [run, n] = tok.includes(':') ? [tok.split(':')[0], +tok.split(':')[1]] : [RUN, +tok], key = run === RUN ? String(n) : run.replace(/^L-l100-/, '') + '-' + n;
  const { notes, clips, match, WK } = runOf(run);
  const m = match.items.find((x) => x.n === n), cl = clips.items.find((x) => x.n === n), h = (notes.his_n || {})[n], nm = names[h] || {}, ck = checks[key] || {};
  const ours = put(ck.loop || path.join(WK, 'p' + n, 'loop.mp4'), \`r\${key}.mp4\`), hers = put(cl.small, \`h\${key}.mp4\`), was = ck.was ? put(ck.was, \`w\${key}.mp4\`) : null;   // results-alt-loop.mjs
  return { id: key,`],
 [`const EQ_HE = { 'medicine-ball': 'כדור כוח', 'band-mini': 'מיני-בנד', wall: 'קיר', 'band-long': 'גומייה', trx: 'TRX', 'pullup-bar': 'מוט מתח', box: 'קופסה / מדרגה' };`,
  `const EQ_HE = { 'medicine-ball': 'כדור כוח', 'band-mini': 'מיני-בנד', wall: 'קיר', 'band-long': 'גומייה', trx: 'TRX', 'pullup-bar': 'מוט מתח', box: 'קופסה / מדרגה',
  'dip-bars': 'מקבילים', 'dumbbell-pair': 'זוג משקולות יד', bodyweight: 'משקל גוף', mat: 'מזרן', barbell: 'מוט', bench: 'ספסל', 'ball-large': 'כדור פיזיו' };`],
];
for (const [a, b] of P) { const [x, y] = REV ? [b, a] : [a, b]; const k = s.split(x).length - 1; if (k !== 1) { console.error('anchor x' + k + ': ' + x.slice(0, 70)); process.exit(1); } s = s.replace(x, () => y); }
fs.writeFileSync(F, s); console.log(REV ? 'reversed' : 'patched');
