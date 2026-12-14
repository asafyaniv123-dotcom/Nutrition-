/* mealprep-icons: Asaf on the phone, 14 Dec (IMG_6320/6321) - "הרגיש לי שמשהו חסר ... להוסיף את הלוגואים שיש
 * לנו בתזונה היומית גם בתכנון כדי שיהיה יותר מזמין, וכשמוסיפים משהו שיהיה ללוגו אור כמו אחרי שמזינים בתזונה".
 * The same five discs as "ארוחות היום" (MEAL_KINDS: sun, fork, moon, apple), in the same pressed material and
 * the same per-meal light once something is there:
 *  - the spread week: every row starts with its meal's disc, lit when the row has a dish;
 *  - "אילו ארוחות לתכנן?": the disc beside each meal, lit when the meal is chosen;
 *  - "מהתפריט שלך, להיום" on יומי: lit once the meal was added to the day.
 * snack2/snack3 wear the snack's apple. No new strings.
 * Run: node tools/patches/mealprep-icons.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const CSS = String.raw`/* the meal discs of "ארוחות היום", in planning too - lit once there is something (14 Dec) */
html body.mod-nutrition .mpw-ki{flex:none;display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;
  background:var(--nu-ground);color:var(--nu-muted);box-shadow:-2px -2px 6px var(--nu-lit),3px 4px 8px var(--nu-shade-soft);transition:box-shadow .3s,color .3s}
html body.mod-nutrition .mpw-ki svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
html body.mod-nutrition .mpw-ki.lit-breakfast{color:#c9962f;box-shadow:-2px -2px 6px var(--nu-lit),3px 4px 8px var(--nu-shade-soft),0 0 12px 3px rgba(249,206,147,.9)}
html body.mod-nutrition .mpw-ki.lit-lunch{color:#5f9b63;box-shadow:-2px -2px 6px var(--nu-lit),3px 4px 8px var(--nu-shade-soft),0 0 12px 3px rgba(191,215,180,.9)}
html body.mod-nutrition .mpw-ki.lit-dinner{color:#5a7fb8;box-shadow:-2px -2px 6px var(--nu-lit),3px 4px 8px var(--nu-shade-soft),0 0 12px 3px rgba(178,205,237,.9)}
html body.mod-nutrition .mpw-ki.lit-snack{color:#c4726c;box-shadow:-2px -2px 6px var(--nu-lit),3px 4px 8px var(--nu-shade-soft),0 0 12px 3px rgba(253,183,167,.9)}
html body.mod-nutrition .mpw-row .mpw-k{width:60px}
html body.mod-nutrition .mpw-tg .mpw-ki{margin-inline-end:12px;vertical-align:middle}
html body.mod-nutrition .mpw-tr .mpw-ki{order:-1}
`;

const PAIRS = [
  ["/* What a new meal is filed under. It opens on the window the clock is in, and\n",
   "/* a planned meal's disc - the same drawing as \"ארוחות היום\", lit when there is something in it */\n" +
   "function mpwKindIc(slot,lit){\n" +
   "  var k=String(slot).replace(/\\d$/,''),ic=MEAL_KINDS[0],i;\n" +
   "  for(i=0;i<MEAL_KINDS.length;i++)if(MEAL_KINDS[i].k===k)ic=MEAL_KINDS[i];\n" +
   "  return '<span class=\"mpw-ki'+(lit?' lit-'+k:'')+'\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\">'+ic.d+'</svg></span>';\n" +
   "}\n" +
   "/* What a new meal is filed under. It opens on the window the clock is in, and\n"],
  ["      h+='<button class=\"mpw-row\" onclick=\"mpwOpenDay(\\''+d+'\\',\\''+s+'\\')\"><span class=\"mpw-k\">'+mpwSlotName(s)+'</span>'+\n",
   "      h+='<button class=\"mpw-row\" onclick=\"mpwOpenDay(\\''+d+'\\',\\''+s+'\\')\">'+mpwKindIc(s,it&&it.t)+'<span class=\"mpw-k\">'+mpwSlotName(s)+'</span>'+\n"],
  ["    for(i=0;i<MPW_ORDER.length;i++)h+=row(w.meals.indexOf(MPW_ORDER[i])>=0,mpwSlotName(MPW_ORDER[i]),'','mpwWizTog(\\'meals\\',\\''+MPW_ORDER[i]+'\\')');\n",
   "    for(i=0;i<MPW_ORDER.length;i++)h+=row(w.meals.indexOf(MPW_ORDER[i])>=0,mpwKindIc(MPW_ORDER[i],w.meals.indexOf(MPW_ORDER[i])>=0)+mpwSlotName(MPW_ORDER[i]),'','mpwWizTog(\\'meals\\',\\''+MPW_ORDER[i]+'\\')');\n"],
  ["    rows+='<div class=\"mpw-tr'+(done[k]?' done':'')+'\"><span class=\"mpw-tn\">",
   "    rows+='<div class=\"mpw-tr'+(done[k]?' done':'')+'\">'+mpwKindIc(k,done[k])+'<span class=\"mpw-tn\">"],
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
