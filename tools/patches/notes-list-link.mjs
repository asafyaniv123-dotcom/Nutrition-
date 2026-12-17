// usage: node tools/patches/notes-list-link.mjs [--undo] - review-notes.mjs read a list line as a bare video id, so a line written
//   'name: https://youtu.be/<id>' (the L-swissball lists, 17 Dec) became the link 'https://youtu.be/name: https://...' in
//   w/decisions-gate.json. Now the id is taken out of the line the way workout.mjs reads it (youtu.be/, v=, shorts/, or a bare id).
import fs from 'node:fs';
const F = 'tools/sheets/review-notes.mjs', undo = process.argv.includes('--undo');
const A = "const link = (n) => ids ? (ids[+n - 1] ? 'https://youtu.be/' + ids[+n - 1] : null)",
  B = "const vidIn = (l) => { const m = /(?:youtu\\.be\\/|[?&]v=|shorts\\/)([\\w-]{11})/.exec(l || '') || /^([\\w-]{11})$/.exec(l || ''); return m ? m[1] : null; };\nconst link = (n) => ids ? (vidIn(ids[+n - 1]) ? 'https://youtu.be/' + vidIn(ids[+n - 1]) : null)";
let s = fs.readFileSync(F, 'utf8'); const [from, to] = undo ? [B, A] : [A, B];
if (s.split(from).length !== 2) throw new Error('anchor not found once: ' + (undo ? 'B' : 'A')); s = s.replace(from, to);
fs.writeFileSync(F, s); console.log(undo ? 'undone' : 'applied');
