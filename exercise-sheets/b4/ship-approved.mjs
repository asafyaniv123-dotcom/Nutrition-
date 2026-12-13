// node exercise-sheets/b4/ship-approved.mjs - Asaf, 13 Dec, approved by name from review-seven (x360, x362, x368, x374, x378) and
//   review-b4 (all of batch 4, x380-x388); NOT x364 and x367. Each goes to dev AND stable: EX_DEMO tail + mp4 in both exdemo dirs,
//   and a progress.json entry. The source of each is the exact loop its approval page showed (an explicit map, not a folder search:
//   batch 4 lives in b4/<name>/, not <id>/). Refuses an id already in EX_DEMO. Run from the repo root.
import fs from 'fs';
const D = 'exercise-sheets/';
const SRC = {
  x360: 'x360/preview', x362: 'x362/seq', x368: 'x368/preview', x374: 'x374/still', x378: 'x378/still',
  x380: 'b4/hollowdrive/fseq', x381: 'b4/sidelungerow/fseq', x382: 'b4/revplankdip/fseq', x383: 'b4/bridgefloor/fseq',
  x384: 'b4/bridgenarrow/fseq', x385: 'b4/situpstand/fseq', x386: 'b4/devilpress/fseq', x387: 'b4/singleleg/fseq', x388: 'b4/stagrdl/fseq',
};
const IDS = Object.keys(SRC);
const mp4 = (id) => D + SRC[id] + '/anim.mp4';
for (const id of IDS) if (!fs.existsSync(mp4(id))) throw new Error(id + ': no ' + mp4(id));
for (const f of ['dev/index.html', 'index.html']) {
  let s = fs.readFileSync(f, 'utf8');
  const a = s.indexOf('var EX_DEMO={'), b = s.indexOf('};', a);
  if (a < 0 || b < 0) throw new Error('no EX_DEMO in ' + f);
  const body = s.slice(a, b);
  for (const id of IDS) if (new RegExp('[{,\\s]' + id + ':\\d').test(body)) throw new Error(id + ' already in ' + f);
  s = s.slice(0, b) + ',' + IDS.map((k) => k + ':1').join(',') + s.slice(b);
  fs.writeFileSync(f, s);
}
for (const id of IDS) for (const d of ['assets/exdemo', 'stable/assets/exdemo']) fs.copyFileSync(mp4(id), `${d}/${id}.mp4`);
const P = D + 'progress.json', p = JSON.parse(fs.readFileSync(P, 'utf8'));
const lib = JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')).exercises;
for (const id of IDS) {
  const still = SRC[id].endsWith('/still');
  p[id] = Object.assign(p[id] || { id, name: lib.find((e) => e.id === id)?.en || id, batch: id >= 'x380' ? 'b4' : 'video-12dec' },
    { status: 'done', date: '2026-12-13', shipped: still ? 'still (one peak frame, rule 1)' : 'loop' });
}
fs.writeFileSync(P, JSON.stringify(p, null, 2) + '\n');
console.log('shipped', IDS.length, IDS.join(' '));
