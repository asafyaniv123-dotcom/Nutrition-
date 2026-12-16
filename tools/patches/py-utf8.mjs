// node tools/patches/py-utf8.mjs [--reverse] - 16 Dec, list L-opex-puregym stage clips: workout-verify.py died printing OCR text with
//   a Chinese character (U+4EBA) - Python's stdout on this machine is cp1255. -I ignores PYTHONIOENCODING, so the flag is -X utf8,
//   on both ways workout.mjs runs Python. And pyAsync joins chunks as Buffers, so a character split between two chunks stays whole.
import fs from 'node:fs';
const F = 'tools/sheets/workout.mjs', REV = process.argv.includes('--reverse');
const P = [
  ["execFileSync(PY, ['-I', ...args], {", "execFileSync(PY, ['-I', '-X', 'utf8', ...args], {"],
  ["const p = spawn(PY, ['-I', ...args]); let o = '', e = '';", "const p = spawn(PY, ['-I', '-X', 'utf8', ...args]); const o = [], e = [];"],
  ["p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (e += d)); p.on('close', (c) => (c ? rej(new Error(args[0] + ': ' + e.slice(-600))) : res(o))); });",
   "p.stdout.on('data', (d) => o.push(d)); p.stderr.on('data', (d) => e.push(d)); p.on('close', (c) => (c ? rej(new Error(args[0] + ': ' + Buffer.concat(e).toString('utf8').slice(-600))) : res(Buffer.concat(o).toString('utf8')))); });"],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a0, b0] of P) { const [a, b] = REV ? [b0, a0] : [a0, b0]; const n = s.split(a).length - 1; if (n !== 1) throw new Error(`${n} matches: ${a.slice(0, 60)}`); s = s.replace(a, b); }
fs.writeFileSync(F, s); console.log(REV ? 'reversed' : 'applied');
