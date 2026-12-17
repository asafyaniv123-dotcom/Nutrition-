// usage: node tools/patches/results-alt-loop.mjs [--reverse]
// results-swipe.mjs: a card may show a LOCAL repair (Asaf, 17 Dec 18:25, 20: "לבדוק אם יש בתוצאה חזרה שבה היציבה נכונה") -
//   --checks {n: {loop: <the new loop file>, was: <the loop he rejected>}}: the new loop first, the rejected one beside it, then her clip.
import fs from 'node:fs';
const F = 'tools/sheets/results-swipe.mjs', REV = process.argv.includes('--reverse');
let s = fs.readFileSync(F, 'utf8'); const NL = s.includes('\r\n') ? '\r\n' : '\n';
const P = [
  [`  const ours = put(path.join(WK, 'p' + n, 'loop.mp4'), \`r\${n}.mp4\`), hers = put(cl.small, \`h\${n}.mp4\`);`,
   `  const ours = put(ck.loop || path.join(WK, 'p' + n, 'loop.mp4'), \`r\${n}.mp4\`), hers = put(cl.small, \`h\${n}.mp4\`), was = ck.was ? put(ck.was, \`w\${n}.mp4\`) : null;   // results-alt-loop.mjs`],
  [`    media: \`<div style="display:flex;gap:6px">\${vid(ours, 'ההדגמה שלנו (הלולאה)')}\${vid(hers, 'הקטע שלה')}</div>\`,`,
   `    media: \`<div style="display:flex;gap:6px">\${vid(ours, ck.loop ? 'הלולאה החדשה (בלי קרדיטים)' : 'ההדגמה שלנו (הלולאה)')}\${was ? vid(was, 'הלולאה שפסלת') : ''}\${vid(hers, 'הקטע שלה')}</div>\`,`],
];
for (const [a, b] of P) { const [x, y] = (REV ? [b, a] : [a, b]).map((z) => z.replace(/\r?\n/g, NL)); const k = s.split(x).length - 1; if (k !== 1) throw new Error(`anchor x${k}: ${x.slice(0, 60)}`); s = s.replace(x, () => y); }
fs.writeFileSync(F, s); console.log(REV ? 'reversed' : 'applied', P.length);
