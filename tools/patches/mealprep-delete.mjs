/* mealprep-delete: Asaf on the phone, 14 Dec (IMG_6322) - "צריך שתהיה אפשרות גם למחוק".
 * Removing was possible only by opening a meal's sheet and finding "להסיר" at its foot. Every filled row of the
 * spread week now ends in a small quiet × that clears that one meal on that one day: a meal she chose to plan
 * goes back to "להוסיף +", an extra one (the second and third snack) leaves the day. The row was one <button>
 * and a button cannot hold another, so it becomes a row holding two: the meal (opens the sheet, as before) and
 * the ×. No new strings: the × is labelled with the existing "להסיר" and the meal's name.
 * Run: node tools/patches/mealprep-delete.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const CSS = String.raw`/* a row is the meal and its × - one tap clears that meal on that day (14 Dec) */
html body.mod-nutrition div.mpw-row{cursor:default}
html body.mod-nutrition .mpw-rb{flex:1;min-width:0;align-self:stretch;display:flex;align-items:center;gap:12px;padding:0;border:none;background:none;
  font-family:inherit;text-align:start;color:inherit;cursor:pointer}
html body.mod-nutrition .mpw-rx{flex:none;display:grid;place-items:center;width:32px;height:32px;padding:0;border:none;border-radius:50%;cursor:pointer;
  background:none;color:var(--nu-muted);font-size:20px;line-height:1;font-family:inherit}
html body.mod-nutrition .mpw-rx:active{box-shadow:inset 2px 2px 5px var(--nu-shade-soft),inset -2px -2px 4px var(--nu-lit)}
`;

const PAIRS = [
  ["      h+='<button class=\"mpw-row\" onclick=\"mpwOpenDay(\\''+d+'\\',\\''+s+'\\')\">'+mpwKindIc(s,it&&it.t)+'<span class=\"mpw-k\">'+mpwSlotName(s)+'</span>'+\n" +
   "         (it&&it.t?'<b class=\"mpw-n\">'+esc(mpwItemName(it))+'</b>'+(it.left?'<span class=\"mpw-prep\">'+_t('שאריות')+'</span>':it.prep?'<span class=\"mpw-prep\">'+_t('מוכן מראש')+'</span>':'')\n" +
   "                 :'<span class=\"mpw-add\">'+_t('להוסיף')+'<i>+</i></span>')+'</button>';}\n",
   "      h+='<div class=\"mpw-row\"><button class=\"mpw-rb\" onclick=\"mpwOpenDay(\\''+d+'\\',\\''+s+'\\')\">'+mpwKindIc(s,it&&it.t)+'<span class=\"mpw-k\">'+mpwSlotName(s)+'</span>'+\n" +
   "         (it&&it.t?'<b class=\"mpw-n\">'+esc(mpwItemName(it))+'</b>'+(it.left?'<span class=\"mpw-prep\">'+_t('שאריות')+'</span>':it.prep?'<span class=\"mpw-prep\">'+_t('מוכן מראש')+'</span>':'')\n" +
   "                 :'<span class=\"mpw-add\">'+_t('להוסיף')+'<i>+</i></span>')+'</button>'+\n" +
   "         (it&&it.t?'<button class=\"mpw-rx\" onclick=\"mpwRowDel(\\''+d+'\\',\\''+s+'\\')\" aria-label=\"'+esc(_t('להסיר'))+': '+esc(mpwItemName(it))+'\">&times;</button>':'')+'</div>';}\n"],
  ["function mpwClear(){\n",
   "/* one meal off one day, from the week itself - no sheet to open */\n" +
   "function mpwRowDel(d,s){\n" +
   "  var o=mpwLoad();if(!o.days[d]||!o.days[d][s])return;\n" +
   "  var y=window.scrollY;delete o.days[d][s];mpwSave(o);renderWeekPlan();window.scrollTo(0,y);\n" +
   "}\n" +
   "function mpwClear(){\n"],
  ["html body.mod-nutrition .mpw-pel{", CSS + "html body.mod-nutrition .mpw-pel{"],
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
