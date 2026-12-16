// node tools/sheets/ve-ship.mjs <id> <loop.mp4> <page> [--dev | --stable] - an approved video-edit loop into the app (Asaf, 13 Dec):
//   dev AND stable: EX_DEMO tail + mp4 in both exdemo dirs, and progress.json. Refuses if the id is already in EX_DEMO.
//   --dev: dev only (13 Dec, the fJQmoPKvjTg workout: stable waits until Asaf has tried the workout on the phone);
//   --stable later sends the same id to stable, and refuses unless dev already has it.
//   Run from the repo root. (First written for x367 as exercise-sheets/x367/ve/ship.mjs.)
import fs from 'fs';
const [ID, SRC, PAGE] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const ONLY = process.argv.includes('--dev') ? 'dev' : process.argv.includes('--stable') ? 'stable' : '';
const HTML = ONLY === 'dev' ? ['dev/index.html'] : ONLY === 'stable' ? ['index.html'] : ['dev/index.html', 'index.html'];
const DIRS = ONLY === 'dev' ? ['assets/exdemo'] : ONLY === 'stable' ? ['stable/assets/exdemo'] : ['assets/exdemo', 'stable/assets/exdemo'];
if (ONLY === 'stable' && !new RegExp('[{,\\s]' + ID + ':\\d').test(fs.readFileSync('dev/index.html', 'utf8').split('var EX_DEMO={')[1].split('};')[0])) throw new Error(ID + ' is not in dev yet');
if (!/^x\d+$/.test(ID || '') || !PAGE) throw new Error('usage: ve-ship.mjs <id> <loop.mp4> <page>');
if (!fs.existsSync(SRC)) throw new Error('no ' + SRC);
for (const f of HTML) {
  let s = fs.readFileSync(f, 'utf8');
  const a = s.indexOf('var EX_DEMO={'), b = s.indexOf('};', a);
  if (a < 0 || b < 0) throw new Error('no EX_DEMO in ' + f);
  if (new RegExp('[{,\\s]' + ID + ':\\d').test(s.slice(a, b))) throw new Error(ID + ' already in ' + f);
  fs.writeFileSync(f, s.slice(0, b) + ',' + ID + ':1' + s.slice(b));
}
for (const d of DIRS) fs.copyFileSync(SRC, `${d}/${ID}.mp4`);
const P = 'exercise-sheets/progress.json', p = JSON.parse(fs.readFileSync(P, 'utf8'));
p[ID] = Object.assign(p[ID] || { id: ID }, { status: ONLY === 'dev' ? 'dev' : 'done', date: new Date().toISOString().slice(0, 10),   // was a fixed 2026-12-13 on every ship (16 Dec)
    shipped: 'loop (video-edit, kling_4_0_flash)', page: PAGE });
fs.writeFileSync(P, JSON.stringify(p, null, 2) + '\n');
console.log('shipped', ID, ONLY || 'dev+stable');
