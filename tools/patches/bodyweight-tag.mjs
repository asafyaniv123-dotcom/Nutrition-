// node tools/patches/bodyweight-tag.mjs - an exercise where the body is the load says so beside its item (28 Dec). loadKind() in the app does not know a
//   raised surface, dip bars, a physio ball..., so with the item alone it drew a barbell and plates. Then: split-exercises.mjs. Only q changes: ids, names and text stay.
import fs from 'node:fs';
const IDS = 'x19 x20 x22 x65 x67 x117 x147 x219 x248 x264 x317 x344 x345 x491 x492 x493 x494 x495 x497 x498 x499 x503 x504 x518'.split(' '), BW = 'משקל גוף';
const F = 'data/exercises.json', B = 'tools/build-exercises.mjs', R = fs.readFileSync(F, 'utf8'), lib = JSON.parse(R), nl = R.endsWith('\n') ? '\n' : '';
if (JSON.stringify(lib) + nl !== R) throw new Error('the library is not written the way this script writes it');
let b = fs.readFileSync(B, 'utf8'); const b0 = b, drift = []; let n = 0;
for (const id of IDS) { const e = lib.exercises.find((x) => x.id === id); if (e.q.includes(BW) || e.q.length !== 1) throw new Error(id + ': ' + e.q);
  e.q.unshift(BW);
  const ln = b.split('\n').filter((l) => /^\s*\[['"]/.test(l) && l.trim().slice(2).startsWith(e.n + l.trim()[1])); if (ln.length !== 1) throw new Error(`${id}: ${ln.length} rows in the build`);
  // the build's row is changed only where it named what the library named: some rows had drifted from it long before (x19 is already body weight there)
  const m = /,\[([^\[\]]*)\](?=,['"][A-Za-z0-9])/.exec(ln[0]), had = m && (m[1].startsWith('Q.') ? new RegExp("[ {,]" + m[1].slice(2) + ":'([^']*)'").exec(b)?.[1] : m[1].slice(1, -1)); if (!m) throw new Error(id + ': row');
  if (had !== e.q[1]) { drift.push(id); continue; } n++; b = b.replace(ln[0], () => ln[0].replace(m[0], () => ',[Q.bw,' + m[1] + ']')); }
const back = JSON.parse(JSON.stringify(lib)); for (const id of IDS) back.exercises.find((x) => x.id === id).q.shift();
if (JSON.stringify(back) + nl !== R || b.length !== b0.length + 5 * n) throw new Error('does not reverse');
fs.writeFileSync(F, JSON.stringify(lib) + nl); fs.writeFileSync(B, b); console.log(`${IDS.length} rows; the build: ${n} changed, ${drift.join(' ')} left as they were`);
