// node tools/patches/gate-wave-fix.mjs [--reverse] - the L-100 gate page (Asaf, 17 Dec): a third button on a new exercise's card,
//   'התרגיל נכון, לחפש סרטון אחר (בלי קרדיטים)' - stored {no:true, fix:true}, so the decide stage reads it as not produced, exactly
//   as before; and, when notes.balance is set, the wave's sum against the balance at the top, with a warning when it is over.
import fs from 'node:fs';
const F = 'tools/sheets/gate-page.mjs', rev = process.argv.includes('--reverse');
const P = [
  ["        (v.rec !== 'none' ? kit.choice(String(it.n), { yes: `להפיק (כ-${c8} קרדיטים)`, no: 'לא להפיק', cost: c8 }) : '')",
   "        (v.rec !== 'none' ? kit.choice(String(it.n), { yes: `להפיק (כ-${c8} קרדיטים)`, fix: 'התרגיל נכון, לחפש סרטון אחר (בלי קרדיטים)', no: 'לא להפיק', cost: c8 }) : '')"],
  ['<p class="top">${esc(TOP)}</p>\n',
   '<p class="top">${esc(TOP)}</p>\n${NOTES.balance ? (() => { const s = canProduce.reduce((a, i) => a + cost(i.n), 0); return `<p class="top">סכום הגל, אם תסמן להפיק את כולם: כ-${s} קרדיטים · היתרה: ${esc(String(NOTES.balance))}${s > NOTES.balance ? \' · <b>הסכום עובר את היתרה: לא אפיק חלקית בלי אישור שלך</b>\' : \'\'}</p>`; })() : \'\'}\n'],
];
let s = fs.readFileSync(F, 'utf8'); const eol = s.includes('\r\n') ? '\r\n' : '\n', orig = s;
for (const [a0, b0] of P) { const [a, b] = (rev ? [b0, a0] : [a0, b0]).map((x) => x.replace(/\n/g, eol));
  const k = s.split(a).length - 1; if (k !== 1) throw new Error('anchor found ' + k + ' times: ' + a.slice(0, 60)); s = s.replace(a, () => b); }
fs.writeFileSync(F, s); console.log(rev ? 'reversed' : 'applied', F);
if (!rev) { let t = s; for (const [a0, b0] of [...P].reverse()) t = t.replace(b0.replace(/\n/g, eol), () => a0.replace(/\n/g, eol));
  if (t !== orig) { fs.writeFileSync(F, orig); throw new Error('does not reverse byte for byte - put back'); } console.log('reverses byte for byte'); }
