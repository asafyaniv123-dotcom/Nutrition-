// usage: node tools/sheets/cover-from-scan.mjs <run> <n,..> [--margin=0.01] [--write]
//   The writing the per-frame scan found in the clip that would be SENT (08-clips.json scan.boxes, fractions of the sent clip) turned
//   into notes.cover boxes in SOURCE fractions (what workout.mjs's delogo reads): undoes the clip's pad and crop. A box that overlaps
//   the body's box of the range (05-ranges best.box) is refused, never covered - writing ON the body is never covered (workout.mjs,
//   16 Dec: the model redraws the body and the cover disappears). After --write: workout.mjs --reclip=<n> re-cuts and re-scans.
import fs from 'node:fs'; import path from 'node:path';
const args = process.argv.slice(2), [ID, NS] = args.filter((a) => !a.startsWith('--')), WRITE = args.includes('--write');
const M = +((args.find((a) => a.startsWith('--margin=')) || '=0.01').split('=')[1]);
const W = path.join('exercise-sheets/workouts', ID, 'w'), J = (f) => JSON.parse(fs.readFileSync(path.join(W, f), 'utf8'));
const clips = J('08-clips.json').items, ranges = J('05-ranges.json').items, scan = J('02-scan.json'), notes = J('notes.json');
const src = (n) => { const a = scan.items || scan; return (Array.isArray(a) ? a.find((x) => x.n === n) : a[n]) || {}; };
const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
let bad = 0; notes.cover = notes.cover || {};
for (const n of NS.split(',').map(Number)) {
  const cl = clips.find((x) => x.n === n), r = ranges.find((x) => x.n === n);
  if (!cl || !cl.scan) { console.log(n, 'no clip or no scan'); bad++; continue; }
  const [cw, ch, cx, cy] = cl.crop.crop, pm = /pad=(\d+):(\d+):(\d+):(\d+)/.exec(cl.crop.pad || ''), [PW, PH, PX, PY] = pm ? pm.slice(1).map(Number) : [cw, ch, 0, 0];
  const [UW, UH] = src(n).uhd_size || [cw + cx, ch + cy];
  const body = r && r.best && r.best.box;
  const out = [];
  for (const b of cl.scan.boxes || []) {
    const [x0, y0, x1, y1] = b.box, to = (f, P, off, c0, U) => (c0 + f * P - off) / U;
    const s = [to(x0, PW, PX, cx, UW) - M, to(y0, PH, PY, cy, UH) - M, to(x1, PW, PX, cx, UW) + M, to(y1, PH, PY, cy, UH) + M].map((v) => +Math.min(1, Math.max(0, v)).toFixed(4));
    const onBody = body && hit(s, body);
    console.log(n, JSON.stringify(b.text), b.first + '-' + b.last + 's', '->', JSON.stringify(s), onBody ? 'ON THE BODY ' + JSON.stringify(body) + ' - refused' : 'ok');
    if (onBody) bad++; else out.push(s);
  }
  if (out.length && WRITE) notes.cover[n] = [...(Array.isArray(notes.cover[n]) ? notes.cover[n] : []), ...out];
}
if (WRITE) { fs.writeFileSync(path.join(W, 'notes.json'), JSON.stringify(notes, null, 1) + '\n'); console.log('notes.cover written'); }
process.exit(bad ? 1 : 0);
