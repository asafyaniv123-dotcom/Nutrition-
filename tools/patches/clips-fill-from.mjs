// node tools/patches/clips-fill-from.mjs [--reverse] - the clips stage (workout.mjs) learns two notes, L-swissball 17 Dec:
//   notes.fill[n] = [[x0,y0,x1,y1,'0xRRGGBB']] - a box of the SOURCE painted flat in a colour of the room (13: the mirror on the left, his
//     reflection in it - the figure count read 0 and the model would make a second figure). Paint, not delogo: a delogo of a person is a
//     smeared person. Only where nothing of the body or the equipment ever passes.
//   notes.from[n] = seconds - the clip starts no earlier than this (12: the caption fades out after the first second; the frames after
//     it are clean, so the clean part is what is sent instead of covering anything).
//   and every sent clip is read for text on EVERY frame (text-scan.py), not three: item.scan.
import fs from 'node:fs';
const F = new URL('../sheets/workout.mjs', import.meta.url);
const EDITS = [
  ["    const [W0, W1] = r.window || [b.start, b.end]; let k",
   "    const [W00, W1] = r.window || [b.start, b.end], W0 = Math.max(W00, +((notes.from || {})[r.n] || 0)); let k"],
  ["      return `delogo=x=${X}:y=${Y}:w=${Math.min(UW - X - 2, Math.ceil((x1 - x0) * UW))}:h=${Math.min(UH - Y - 2, Math.ceil((y1 - y0) * UH))}`; });\n",
   "      return `delogo=x=${X}:y=${Y}:w=${Math.min(UW - X - 2, Math.ceil((x1 - x0) * UW))}:h=${Math.min(UH - Y - 2, Math.ceil((y1 - y0) * UH))}`; })\n" +
   "      .concat(((notes.fill || {})[r.n] || []).map(([x0, y0, x1, y1, col]) => `drawbox=x=${Math.floor(x0 * UW)}:y=${Math.floor(y0 * UH)}:w=${Math.ceil((x1 - x0) * UW)}:h=${Math.ceil((y1 - y0) * UH)}:color=${col || '0x808080'}:t=fill`));\n"],
  ["    const ver = lastJson(await pyAsync([path.join(S, 'workout-verify.py'), sentF]));\n",
   "    const ver = lastJson(await pyAsync([path.join(S, 'workout-verify.py'), sentF]));\n" +
   "    const scan = lastJson(await pyAsync([path.join(S, 'text-scan.py'), sentF, '--json=' + path.join(dir, 'scan.json'), '--zoom=' + path.join(dir, 'scan.jpg')]));   // every frame (Asaf, 17 Dec)\n"],
  ["crop, verify: ver, figures:", "crop, verify: ver, scan: { boxes: scan.boxes, hits: scan.hits, pass: scan.pass, zoom: scan.hits ? path.join(dir, 'scan.jpg') : null }, figures:"],
];
const rev = process.argv.includes('--reverse');
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of EDITS) { const [from, to] = rev ? [b, a] : [a, b];
  if (s.split(from).length !== 2) { console.error('anchor not found once:', from.slice(0, 90)); process.exit(1); }
  s = s.replace(from, () => to); }
fs.writeFileSync(F, s); console.log(rev ? 'reversed' : 'applied', EDITS.length, 'edits');
