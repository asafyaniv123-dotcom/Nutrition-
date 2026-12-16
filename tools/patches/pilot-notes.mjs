// node tools/patches/pilot-notes.mjs [--reverse] - notes.pilot[kind] = [{n}] names a kind's pilot when the gate's is gone
//   (L-opex-puregym, 16 Dec: he declined 8, the barbell pilot, and approved 9; the gate found no TRX pilot and he approved 17 -
//   without this both wait forever on a pilot that will never run). The gate's choice stands wherever notes say nothing.
//   Applies on top of as-is-test.mjs; reverses byte for byte.
import fs from 'node:fs';
const REV = process.argv.includes('--reverse'), F = 'tools/sheets/workout-after.mjs';
const P = [
  ["if (pilot && !((gate.pilot || {})[pilot] || []).some((p) => p.n === n && !p.exists)) { deferred.push({ n, why: `after the pilot of ${pilot} (moves ${((gate.pilot || {})[pilot] || []).map((p) => p.n).join(', ')})` }); continue; }",
   "const pilots = (notes.pilot || {})[pilot] || (gate.pilot || {})[pilot] || [];   // notes.pilot: the gate's pilot is gone (pilot-notes.mjs)\n      if (pilot && !pilots.some((p) => p.n === n && !p.exists)) { deferred.push({ n, why: `after the pilot of ${pilot} (moves ${pilots.map((p) => p.n).join(', ')})` }); continue; }"],
];
let s = fs.readFileSync(F, 'utf8'); const CR = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
const one = (x, y) => { const k = s.split(x).length - 1; if (k !== 1) throw new Error(`${k} matches: ${x.slice(0, 70)}`); s = s.replace(x, () => y); };
for (const [x, y] of REV ? [...P].reverse().map(([a, b]) => [b, a]) : P) one(x, y);
fs.writeFileSync(F, CR ? s.replace(/\n/g, '\r\n') : s); console.log(REV ? 'reversed' : 'applied');
