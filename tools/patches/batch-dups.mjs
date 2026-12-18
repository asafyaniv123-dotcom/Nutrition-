// node tools/patches/batch-dups.mjs [--reverse] - batch-page.mjs reads the 'duplicate' marks before every batch (Asaf, 18 Dec: "לפני כל
//   מנה: לקרוא את רשימת ה'כפול' שהסשן הראשון כותב במאגר, ולא להכניס למנה קטע שמסומן כך. אם במנה יש שני קטעים של אותו תרגיל עם
//   אותו ציוד, לעצור ולשאול"). Three sources: a pool item marked dup/duplicate/כפול (or listed in the pool's dups), session 1's
//   family check (exercise-sheets/workouts/L-s1-tools/family-check.mjs, run fresh over the batch's L-s1 runs - OUT = the same
//   movement on the same kit as a demo or an approved clip), and two items of the batch with the same family on the same kit, or
//   the same library id - the batch stops and asks. Reverses byte for byte.
import fs from 'node:fs';
const F = 'tools/sheets/batch-page.mjs', REV = process.argv.includes('--reverse');
const P = [
 ["import path from 'node:path';", "import path from 'node:path';\nimport { execFileSync } from 'node:child_process';"],
 ["if (bad.length) { console.error('batch refused:\\n  ' + bad.join('\\n  ')); process.exit(1); }",
  `// the 'duplicate' marks (Asaf, 18 Dec) - see tools/patches/batch-dups.mjs
{ const S1P = path.join(R, 'exercise-sheets', 'lists', 'pool-s1.json'), s1pool = fs.existsSync(S1P) ? JSON.parse(fs.readFileSync(S1P, 'utf8')) : {};
  const listed = new Set([...(s1pool.dups || []), ...(s1pool['כפול'] || []), ...(pool.dups || [])].map(String));
  for (const i of items) { const p = PI.find((x) => x.run === i.run && x.n === i.n) || {};
    if (p.dup || p.duplicate || p['כפול'] || listed.has(i.run + ':' + i.n)) bad.push(\`\${i.run}:\${i.n}: marked duplicate in the pool\${p.note ? ' (' + p.note + ')' : ''}\`); }
  const s1runs = [...new Set(items.map((i) => i.run).filter((r) => /^L-s1-/.test(r)))], FAM = {};
  const FC = path.join(R, 'exercise-sheets', 'workouts', 'L-s1-tools', 'family-check.mjs');
  if (s1runs.length && fs.existsSync(FC)) {
    const txt = execFileSync('node', [FC, ...s1runs], { encoding: 'utf8', maxBuffer: 1 << 26 });
    for (const l of txt.split('\\n')) { const m = /^(L-s1-[\\w-]+):(\\d+) (OUT|pass|LABEL) .*?\\[([^\\]]*)\\]\\s*(.*)$/.exec(l); if (m) FAM[m[1] + ':' + m[2]] = { v: m[3], fam: m[4], why: m[5] }; }
    for (const i of items) { const f = FAM[i.run + ':' + i.n]; if (f && f.v === 'OUT') bad.push(\`\${i.run}:\${i.n}: duplicate (family check) - \${f.why}\`); } }
  const seen = {};
  for (const i of items) { const f = FAM[i.run + ':' + i.n], p = PI.find((x) => x.run === i.run && x.n === i.n) || {};
    for (const k of [f && f.fam && 'fam:' + f.fam.split('/').filter((_, j) => j !== 1).join('/'), p.lib_id && 'id:' + p.lib_id].filter(Boolean)) {
      if (seen[k]) bad.push(\`STOP AND ASK ASAF: \${seen[k]} and \${i.run}:\${i.n} are the same exercise on the same kit (\${k})\`); else seen[k] = i.run + ':' + i.n; } } }
if (bad.length) { console.error('batch refused:\\n  ' + bad.join('\\n  ')); process.exit(1); }`]];
let t = fs.readFileSync(F, 'utf8');
for (const [a, b] of P) { const [x, y] = REV ? [b, a] : [a, b]; if (t.split(x).length !== 2) throw new Error('anchor count != 1: ' + x.slice(0, 60)); t = t.replace(x, () => y); }
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
