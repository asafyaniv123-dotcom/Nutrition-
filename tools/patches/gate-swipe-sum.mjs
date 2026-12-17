// node tools/patches/gate-swipe-sum.mjs [--undo] - the swipe gate page shows the wave sum against the balance in its top line
// (Asaf, 17 Dec: "each page: the wave sum against the balance"), and says a swipe approves a clip, never produces.
// It also reports the real canProduce, so the run log stops printing "~0 credits" for a swipe page.
import fs from 'node:fs';
const F = 'tools/sheets/gate-page.mjs', UNDO = process.argv.includes('--undo');
const P = [
  [`swipeKit('gate-' + ID, ID, { post: \`/review/d/\${ID}/gate\`, cards: swCards, title: dl.title, version: at });`,
   `swipeKit('gate-' + ID, ID, { post: \`/review/d/\${ID}/gate\`, cards: swCards, title: dl.title + (NOTES.balance ? \` · אישור קטעים, בלי הפקה · סכום הגל בהפקה: כ-\${canProduce.reduce((a, i) => a + cost(i.n), 0)} קרדיטים · היתרה: \${NOTES.balance}\` : ''), version: at });`],
  [`return { html: swHtml, verdict, init, notNow: [], canProduce: [], swipe: swCards.length };`,
   `return { html: swHtml, verdict, init, notNow: [], canProduce: canProduce.map((i) => i.n), swipe: swCards.length };`],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of P) { const [f, t] = UNDO ? [b, a] : [a, b]; const n = s.split(f).length - 1; if (n !== 1) { console.error('anchor count ' + n + ': ' + f.slice(0, 70)); process.exit(1); } s = s.replace(f, () => t); }
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied');
