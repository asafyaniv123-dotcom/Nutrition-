/* mealprep-flow-start: Asaf on the phone (13 Dec, IMG_6267): "לחצתי כאן אבל בכלל לא הבנתי איך אני יכול
 * להוסיף צהריים וגם זה לא נראה כמו שחשבתי". His sandbox held a week written with the old one-day screen, so
 * the door skipped the steps and opened the spread week - "7 ימים · 0 ארוחות", only the rows already written,
 * no way to a meal never planned. The spread week now opens only for a plan made by the steps (o.last);
 * anything older starts at "להתחיל". On top of mealprep-flow.mjs.
 * Run: node tools/patches/mealprep-flow-start.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const PAIRS = [
  ["  if(mpwSpanDays(o).length)return mpwSpreadRender();\n",
   "  if(o.last&&mpwSpanDays(o).length)return mpwSpreadRender();   // only a week the steps made\n"],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const from = rev ? b : a, to = rev ? a : b;
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n, JSON.stringify(from.slice(0, 90))); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log(rev ? 'reversed' : 'applied', PAIRS.length);
