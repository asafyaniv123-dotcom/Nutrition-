// node exercise-sheets/video-12dec/ship-approved-b23.mjs <id>... - Asaf, 12 Dec, after the outside check of batches 2 and 3: "the rest of
//   batch 2 and batch 3 are approved by name as they are and can go up now"; the stretches go up as ONE still frame (his rule 1: the
//   peak, no loop). Each id named here goes to dev AND stable: EX_DEMO tail + mp4 (loop from <id>/preview, still from <id>/still), and a
//   progress.json entry with status done. Refuses an id already in EX_DEMO, or one with neither folder.
import fs from 'fs';
const IDS = process.argv.slice(2);
if (!IDS.length) throw new Error('name the ids');
// a multi-frame loop (rule 2: seq/, or b/seq/ when the exercise was redone from another shot) wins over the old two-frame preview/
const src = (id) => ['fseq2', 'fseq', 'still', 'b/seq', 'seq', 'preview'].map((d) => `exercise-sheets/${id}/${d}/anim.mp4`).find((p) => fs.existsSync(p));
for (const id of IDS) if (!src(id)) throw new Error(id + ': no still/ or preview/ mp4');
for (const f of ['dev/index.html', 'index.html']) {
  let s = fs.readFileSync(f, 'utf8');
  const a = s.indexOf('var EX_DEMO={'), b = s.indexOf('};', a);
  const body = s.slice(a, b);
  for (const id of IDS) if (new RegExp('[{,\\s]' + id + ':\\d').test(body)) throw new Error(id + ' already in ' + f);
  s = s.slice(0, b) + ',' + IDS.map((k) => k + ':1').join(',') + s.slice(b);
  fs.writeFileSync(f, s);
}
for (const id of IDS) for (const d of ['assets/exdemo', 'stable/assets/exdemo']) fs.copyFileSync(src(id), `${d}/${id}.mp4`);
const P = 'exercise-sheets/progress.json', p = JSON.parse(fs.readFileSync(P, 'utf8'));
const lib = JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')).exercises;
for (const id of IDS) {
  const still = src(id).includes('/still/');
  p[id] = Object.assign(p[id] || { id, name: lib.find((e) => e.id === id)?.en || id, batch: 'video-12dec' },
    { status: 'done', date: new Date().toISOString().slice(0, 10), shipped: still ? 'still (one peak frame, rule 1)' : 'loop' });
}
fs.writeFileSync(P, JSON.stringify(p, null, 2) + '\n');
console.log('shipped', IDS.join(' '));
