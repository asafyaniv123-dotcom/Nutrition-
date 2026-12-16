// node tools/patches/vc-swing-reloop.mjs [--reverse] - Asaf, 16 Dec: the 2.2 s swing and its re-measured guide replace x167's in dev,
//   and the five rebuilt loops (x477-x480, x482) replace theirs. dev/index.html only: EX_DEMO version 1 -> 2 for the six (so a phone
//   that cached the old mp4 asks again), and EX_GUIDE.x167. The mp4s are copied separately (assets/exdemo/, dev only).
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
const IDS = ['x167', 'x477', 'x478', 'x479', 'x480', 'x482'];
const G_OLD = 'x167:[[0.1,40,70,36],[0.1,40,37,38],[1.6,39,45,32],[1.6,65,18,30]],';
const G_NEW = 'x167:[[1.6,46,76,40],[0.8,46,47,36],[0.8,38,60,34],[2.0,60,34,44]],';
let s = fs.readFileSync(F, 'utf8');
const one = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`${a}: ${n} matches, expected 1`); s = s.replace(a, b); };
const demo = s.indexOf('var EX_DEMO='); if (demo < 0) throw new Error('EX_DEMO not found');
for (const id of IDS) {
  const [a, b] = REV ? [`${id}:2`, `${id}:1`] : [`${id}:1`, `${id}:2`];
  const end = s.indexOf('}', demo), head = s.slice(0, demo), body = s.slice(demo, end), tail = s.slice(end);
  const re = new RegExp(`([{,\\s])${a}(?=[,}\\s])`, 'g'), n = (body.match(re) || []).length;
  if (n !== 1) throw new Error(`EX_DEMO ${a}: ${n} matches`);
  s = head + body.replace(re, `$1${b}`) + tail;
}
REV ? one(G_NEW, G_OLD) : one(G_OLD, G_NEW);
fs.writeFileSync(F, s);
console.log(REV ? 'reversed' : 'applied', IDS.join(' '));
