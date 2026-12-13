// node tools/sheets/ve-ship.mjs <id> <loop.mp4> <page> - an approved video-edit loop into the app (Asaf, 13 Dec):
//   dev AND stable: EX_DEMO tail + mp4 in both exdemo dirs, and progress.json. Refuses if the id is already in EX_DEMO.
//   Run from the repo root. (First written for x367 as exercise-sheets/x367/ve/ship.mjs.)
import fs from 'fs';
const [, , ID, SRC, PAGE] = process.argv;
if (!/^x\d+$/.test(ID || '') || !PAGE) throw new Error('usage: ve-ship.mjs <id> <loop.mp4> <page>');
if (!fs.existsSync(SRC)) throw new Error('no ' + SRC);
for (const f of ['dev/index.html', 'index.html']) {
  let s = fs.readFileSync(f, 'utf8');
  const a = s.indexOf('var EX_DEMO={'), b = s.indexOf('};', a);
  if (a < 0 || b < 0) throw new Error('no EX_DEMO in ' + f);
  if (new RegExp('[{,\\s]' + ID + ':\\d').test(s.slice(a, b))) throw new Error(ID + ' already in ' + f);
  fs.writeFileSync(f, s.slice(0, b) + ',' + ID + ':1' + s.slice(b));
}
for (const d of ['assets/exdemo', 'stable/assets/exdemo']) fs.copyFileSync(SRC, `${d}/${ID}.mp4`);
const P = 'exercise-sheets/progress.json', p = JSON.parse(fs.readFileSync(P, 'utf8'));
p[ID] = Object.assign(p[ID] || { id: ID }, { status: 'done', date: '2026-12-13', shipped: 'loop (video-edit, kling_4_0_flash)', page: PAGE });
fs.writeFileSync(P, JSON.stringify(p, null, 2) + '\n');
console.log('shipped', ID);
