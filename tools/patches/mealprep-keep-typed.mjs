/* mealprep-keep-typed: Asaf on the phone, 14 Dec (IMG_6325) - "ברגע שהוספתי ארוחה ואחר כך לחצתי על הלחצנים למטה
 * של האפשרויות, הוא פשוט מחק לי את מה שכתבתי בארוחה".
 * A meal written into the field but not yet sent with "+" lived only in the field, and every choice on the
 * screen (eating out, the time, how long, when it is made) redraws the screen - so the words were gone.
 * "הבא" already took what was waiting in the field; now every choice on the meal step does the same first.
 * Run: node tools/patches/mealprep-keep-typed.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const PAIRS = [
  ["function mpwWizSet(fn){var o=mpwLoad();if(!o.wiz)return;fn(o.wiz,o);mpwSave(o);renderWeekPlan();}\n",
   "function mpwWizSet(fn){\n" +
   "  /* words still waiting in the field are a meal she wrote: keep them before the screen is drawn again */\n" +
   "  var pe=document.getElementById('mpw-wi'),o0;\n" +
   "  if(pe&&pe.value.trim()&&(o0=mpwLoad()).wiz&&o0.wiz.step==='meal')mpwWizType(mpwWizMeals(o0.wiz)[o0.wiz.q],1);\n" +
   "  var o=mpwLoad();if(!o.wiz)return;fn(o.wiz,o);mpwSave(o);renderWeekPlan();\n" +
   "}\n"],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const from = rev ? b : a, to = rev ? a : b;
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log(rev ? 'reversed' : 'applied', PAIRS.length);
