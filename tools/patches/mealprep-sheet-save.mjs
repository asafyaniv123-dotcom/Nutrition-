/* mealprep-sheet-save: Asaf on the phone, 14 Dec (IMG_6291) - "הכנסתי ביום ספציפי ארוחת צהריים ולחצתי שמור,
 * זה לא שינה כלום ולא שמר כלום". The save itself works (walked: the item is stored and drawn). Two things on an
 * iPhone stand between the finger and it:
 * 1 the DEV badge is fixed at bottom:118px, z 9999 - with the keyboard up the sheet's write row rises to that
 *   height, and in his screenshot the badge lies over "שמור". While anything is typed into, or the meal sheet
 *   is open, the badge steps aside (dev only; stable has no badge).
 * 2 a tap on a button while the keyboard is up first blurs the field; the keyboard drops, the sheet moves, and
 *   the click lands where the button no longer is. The sheet's "שמור" (and the wizard's "+") keep the focus on
 *   press, so the click arrives at the button it started on.
 * Run: node tools/patches/mealprep-sheet-save.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const A = 'body:has(#fcb .hcmd-card) #dev-badge{display:none!important}\n';
const PAIRS = [
  [A, A + 'body:has(:is(input,textarea,select):focus) #dev-badge,body:has(#mpw-ov) #dev-badge{display:none!important}\n'],
  ["'\" placeholder=\"'+esc(_t('או לכתוב מה אוכלים'))+'\" onkeydown=\"if(event.key===\\'Enter\\')mpwWrite()\">'+\n     '<button onclick=\"mpwWrite()\">",
   "'\" placeholder=\"'+esc(_t('או לכתוב מה אוכלים'))+'\" onkeydown=\"if(event.key===\\'Enter\\')mpwWrite()\">'+\n     '<button onpointerdown=\"event.preventDefault()\" onclick=\"mpwWrite()\">"],
  ["')\"><button onclick=\"mpwWizType(\\''+s+'\\')\" aria-label=", "')\"><button onpointerdown=\"event.preventDefault()\" onclick=\"mpwWizType(\\''+s+'\\')\" aria-label="],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const from = rev ? b : a, to = rev ? a : b;
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n, JSON.stringify(from.slice(0, 80))); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log(rev ? 'reversed' : 'applied', PAIRS.length);
