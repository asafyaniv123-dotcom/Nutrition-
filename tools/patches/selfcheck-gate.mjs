// usage: node tools/patches/selfcheck-gate.mjs [--reverse]
// The self-check's two hooks (Asaf, 17 Dec 18:23: "כרטיס שלא עובר את הבדיקה לא מגיע אליי"):
//   self-check.mjs: another person counts from 3 frames (a single-frame flicker held 3 cards he approved in L-l100-w2)
//   gate-page.mjs, swipe mode: a card in notes.held is left off the page, unless held.show (no alternative - it comes with its reasons);
//   the title says how many were held.
import fs from 'node:fs';
const REV = process.argv.includes('--reverse');
const P = [
  ['tools/sheets/self-check.mjs', `if (cl && cl.figures && cl.figures.multi_pose) why.push(`, `if (cl && cl.figures && cl.figures.multi_pose >= 3) why.push(`],
  ['tools/sheets/gate-page.mjs', `const swCards = match.items.filter((it) => it.status !== 'dup').map((it) => {`,
    `const HELD = NOTES.held || {}, heldN = Object.keys(HELD).filter((n) => !HELD[n].show).length;   // the self-check (self-check.mjs)\n    const swCards = match.items.filter((it) => it.status !== 'dup' && !(HELD[it.n] && !HELD[it.n].show)).map((it) => {`],
  ['tools/sheets/gate-page.mjs', `        extra: (what ? \`<p><b>\${esc(what)}</b></p>\` : '') + (show ?`,
    `        extra: (HELD[it.n] ? \`<p><b>לא עבר את הבדיקה העצמית, ולא מצאתי חלופה:</b> \${esc(HELD[it.n].why.join(' · '))}</p>\` : '') + (what ? \`<p><b>\${esc(what)}</b></p>\` : '') + (show ?`],
  ['tools/sheets/gate-page.mjs', `: ''), version: at });\n    const swHtml`,
    `: '') + (heldN ? \` · \${heldN} נעצרו בבדיקה העצמית ולא מוצגים: מחפשים להם חלופה\` : ''), version: at });\n    const swHtml`],
];
for (const [f, a, b] of P) { let s = fs.readFileSync(f, 'utf8'); const [x, y] = REV ? [b, a] : [a, b];
  const k = s.split(x).length - 1; if (k !== 1) throw new Error(`${f}: anchor found ${k} times: ${x.slice(0, 60)}`); s = s.replace(x, () => y); fs.writeFileSync(f, s); }
console.log(REV ? 'reversed' : 'applied', P.length);
