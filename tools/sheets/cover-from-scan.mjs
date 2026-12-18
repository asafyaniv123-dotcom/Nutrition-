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
  // the frame the crop was cut from (the 4K/HD source): 01-download.json has it per item in a list, or once for a single video; 02-scan
  //   has it only in old runs. Never guessed from the crop - [cw + cx, ch + cy] assumed the crop reached the right and bottom edges,
  //   and put L-s1-gym2 5's Concept2 cover 0.12 to the right (session 1, 18 Dec; its covers.mjs placed it by hand)
  const dl = fs.existsSync(path.join(W, '01-download.json')) ? J('01-download.json') : {}, dli = (dl.items || []).find((x) => x.n === n) || dl;
  const size = dli.uhd_size || src(n).uhd_size;
  if (!size) { console.log(n, 'the source frame size is unknown (01-download.json uhd_size) - refused, no cover written'); bad++; continue; }
  const [UW, UH] = size;
  const body = r && r.best && r.best.box;
  const out = [];
  // and the writing the final check read on the clip as it is NOW (verify.text: OCR of the sent clip after the last cut) - the scan can
  //   be empty where verify reads a name (L-s1-gym2 23: ROGUE, 1029), and batch-page refuses on verify
  const VB = {}; for (const t of (cl.verify && cl.verify.text) || []) { const k = t.box.map((v) => v.toFixed(2)).join(); (VB[k] = VB[k] || { text: t.text, box: t.box, first: t.t, last: t.t }).last = t.t; }
  const known = (bx) => (cl.scan.boxes || []).some((s) => s.box.every((v, i) => Math.abs(v - bx[i]) < 0.03));
  for (const b of [...(cl.scan.boxes || []), ...Object.values(VB).filter((v) => !known(v.box))]) {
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
