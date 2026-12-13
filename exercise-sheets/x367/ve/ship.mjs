// node exercise-sheets/x367/ve/ship.mjs - Asaf, 13 Dec: the video-edit result "worked excellently"; the loop cut locally from it
//   (x367/ve/loop.mp4: the whole 6 s edit, closed by a 0.25 s dissolve from its last frame into its first, 540x540, 20 fps)
//   goes into the app. dev AND stable: EX_DEMO tail + mp4 in both exdemo dirs, and progress.json. Refuses if x367 is already
//   in EX_DEMO. Run from the repo root.
import fs from 'fs';
const ID = 'x367', SRC = 'exercise-sheets/x367/ve/loop.mp4';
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
p[ID] = Object.assign(p[ID] || { id: ID }, { status: 'done', date: '2026-12-13', shipped: 'loop (video-edit, kling_4_0_flash)', page: 'x367/ve/review-ve.html' });
fs.writeFileSync(P, JSON.stringify(p, null, 2) + '\n');
console.log('shipped', ID);
