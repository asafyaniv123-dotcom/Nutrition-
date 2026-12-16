// node tools/patches/as-is-test.mjs [--reverse] - a clip with writing in it may go to production AS IT IS, without a cover, when
//   notes.as_is[n] says why (Asaf, 16 Dec: "no removal tool. Instead, a test: run one of the 7 as it is ... the model redraws the
//   whole body as our figure, and the writing may simply disappear"). Such a prompt gains his one positive sentence -
//   "The figure's glowing body surface is plain and smooth." - and never the words 'no text' or 'without text' (NEGATIVE stays).
//   notes.wait[n] holds a move back (deferred, with the reason) instead of refusing the whole queue - the six that wait on that test.
//   Applies on top of gate-words.mjs; reverses byte for byte.
import fs from 'node:fs';
const REV = process.argv.includes('--reverse'), F = 'tools/sheets/workout-after.mjs';
const P = [
  ["const NEGATIVE = /\\b(no|not|without|never|don't|avoid)\\b/i;",
   "const NEGATIVE = /\\b(no|not|without|never|don't|avoid)\\b/i;\nconst SMOOTH = \"The figure's glowing body surface is plain and smooth.\";   // a clip sent with its writing (notes.as_is, Asaf 16 Dec)"],
  ["if (cl.verify && cl.verify.text.length && !((notes.cover || {})[n])) {",
   "if (cl.verify && cl.verify.text.length && !((notes.cover || {})[n]) && !((notes.as_is || {})[n])) {"],
  ["const prompt = BASE.replace('{POSTURE}', posture)",
   "const prompt = BASE.replace('{POSTURE}', posture + ((notes.as_is || {})[n] ? ' ' + SMOOTH : ''))"],
  ["      if (cl.verify && cl.verify.text.length && !((notes.cover",
   "      if ((notes.wait || {})[n]) { deferred.push({ n, why: notes.wait[n] }); continue; }   // waits on a test, said why (Asaf 16 Dec)\n      if (cl.verify && cl.verify.text.length && !((notes.cover"],
];
let s = fs.readFileSync(F, 'utf8'); const CR = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
const one = (x, y) => { const k = s.split(x).length - 1; if (k !== 1) throw new Error(`${k} matches: ${x.slice(0, 70)}`); s = s.replace(x, () => y); };
for (const [x, y] of REV ? [...P].reverse().map(([a, b]) => [b, a]) : P) one(x, y);
fs.writeFileSync(F, CR ? s.replace(/\n/g, '\r\n') : s); console.log(REV ? 'reversed' : 'applied');
