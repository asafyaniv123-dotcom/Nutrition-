// node tools/patches/seam-fix-v2.mjs [--undo] - Asaf, 16 Dec, the seam-fix page: "approved: all except x391". The nine replaced
//   loops (assets/exdemo, dev only) get EX_DEMO version 2 in dev/index.html, so a phone that cached the old file fetches the new
//   one. Only the EX_DEMO declaration line is touched; index.html (stable) is not.
import fs from 'fs';
const F = 'dev/index.html', IDS = ['x407','x423','x426','x454','x462','x392','x393','x395','x192'], undo = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8');
const a = s.indexOf('var EX_DEMO={'), b = s.indexOf('}', a);
if (a < 0 || b < 0) throw new Error('EX_DEMO not found');
let line = s.slice(a, b + 1);
for (const id of IDS) {
  const from = new RegExp('([{,])' + id + ':' + (undo ? 2 : 1) + '(?=[,}])', 'g');
  const n = (line.match(from) || []).length;
  if (n !== 1) throw new Error(id + ': expected one ' + (undo ? 2 : 1) + ', found ' + n);
  line = line.replace(from, '$1' + id + ':' + (undo ? 1 : 2));
}
fs.writeFileSync(F, s.slice(0, a) + line + s.slice(b + 1));
console.log((undo ? 'undone: ' : 'bumped: ') + IDS.join(' '));
