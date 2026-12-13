/* mealprep-flow-calm: Asaf on the phone, 13 Dec (IMG_6279-6281). On top of mealprep-flow-type.mjs.
 * 1 "הוא לא חישב שום קלוריות" - her own words had no values until she logged a meal of that name, so a week
 *   written in words read 0 of 1,975. They are priced again the way the nutrition line prices a meal (the
 *   coach, told it was eaten), once per wording, for someone who follows values; a meal she actually logged
 *   by that name still wins. Asked for when the spread week or the values screen opens, so a week planned
 *   before this is priced too; the screen redraws as the answers come in.
 * 2 "לפרק למצרכים" under every written item, in brown, was too much: it is now a small quiet round button
 *   at the row's end, with the words as its label for a screen reader.
 * 3 "מהתפריט שלך להיום נשאר תקוע ... צריך שיהיה בלחיצת כפתור לפתוח ולסגור אותו" - the card on יומי is one
 *   line (title, how many, a chevron) until she opens it; open or closed is remembered.
 * Run: node tools/patches/mealprep-flow-calm.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const CSS = String.raw`/* quieter: a small round button to break a dish up, and the day's menu folded (13 Dec, after the phone) */
html body.mod-nutrition .mpw-pbi{flex:none;display:grid;place-items:center;width:32px;height:32px;padding:0;border:none;border-radius:50%;cursor:pointer;
  background:var(--nu-ground);color:var(--nu-muted);box-shadow:-2px -2px 5px var(--nu-lit),2px 3px 6px var(--nu-shade-soft)}
html body.mod-nutrition .mpw-pbi svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
html body.mod-nutrition .mpw-pbi.on{box-shadow:inset 2px 2px 5px var(--nu-shade-soft),inset -2px -2px 4px var(--nu-lit)}
html body.mod-nutrition .mpw-tt{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:6px 0;border:none;background:none;cursor:pointer;font-family:inherit;text-align:start}
html body.mod-nutrition .mpw-tt .mpw-th{flex:1;padding:0}
html body.mod-nutrition .mpw-tt small{flex:none;font-size:13px;font-weight:600;color:var(--nu-muted)}
html body.mod-nutrition .mpw-tt i{flex:none;font-style:normal;font-size:20px;line-height:1;color:var(--nu-muted);transform:rotate(90deg);transition:transform .2s}
html body.mod-nutrition .mpw-tt[aria-expanded="true"] i{transform:rotate(-90deg)}
html body.mod-nutrition .mpw-tt+.mpw-tr{border-top:1px solid var(--nu-shade-soft)}
html body.mod-nutrition .mpw-today .mpw-wk{display:block;width:100%;border:none;background:none;padding:10px 0 8px;cursor:pointer;font-family:inherit;font-size:13.5px;font-weight:800;color:#7d5a14;text-align:end}
`;

const PAIRS = [
  // 1: her words priced again
  ["  if(!key||o.est[key]||!SYNC_SERVER||!mpwTracks())return;\n",
   "  if(!key||o.est[key]||_mpwEstBusy[key]||!SYNC_SERVER||!mpwTracks())return;\n  _mpwEstBusy[key]=1;\n"],
  ["    if(curTab==='today'&&document.querySelector('.mpw-today'))render();\n  },function(){});\n}\n",
   "    if(curTab==='today'&&document.querySelector('.mpw-today'))render();\n" +
   "    else if(curTab==='week'&&!o2.wiz&&_mpwView!=='shop')renderWeekPlan();\n" +
   "  },function(){delete _mpwEstBusy[key];});\n}\n" +
   "/* every planned meal in her own words, priced once - asked when the week or its values are opened */\n" +
   "var _mpwEstBusy={};\n" +
   "function mpwEstimateAll(o){\n" +
   "  if(!mpwTracks())return;\n" +
   "  mpwSpanDays(o).forEach(function(d){var x=o.days[d]||{},k;for(k in x)if(x[k]&&x[k].src==='x'&&!mpwLearned(x[k].t))mpwEstimate(x[k].t);});\n" +
   "}\n"],
  ["  if(it.src==='x')return mpwLearned(it.t);\n",
   "  if(it.src==='x'){var lv=mpwLearned(it.t);if(lv)return lv;o=o||mpwLoad();var e=o.est[String(it.t).trim().toLowerCase()];return e&&e.kcal?e:null;}\n"],
  ["function mpwSpreadRender(){\n  var o=mpwLoad(),days=mpwSpanDays(o),tr=mpwTracks(),ms=(o.last&&o.last.meals)||[],h='',i,j,d,x,s,it,dv;\n",
   "function mpwSpreadRender(){\n  var o=mpwLoad(),days=mpwSpanDays(o),tr=mpwTracks(),ms=(o.last&&o.last.meals)||[],h='',i,j,d,x,s,it,dv;\n  mpwEstimateAll(o);\n"],
  ["  var o=mpwLoad(),days=mpwDays(),i,d,h='',TT={kcal:TARGETS.kcal,p:TARGETS.p,c:TARGETS.c,f:TARGETS.f};\n",
   "  var o=mpwLoad(),days=mpwDays(),i,d,h='',TT={kcal:TARGETS.kcal,p:TARGETS.p,c:TARGETS.c,f:TARGETS.f};\n  mpwEstimateAll(o);\n"],
  ["_t('הערכים מגיעים ממה שנרשם בפועל, וממתכונים ומוצרים ששמרת עם ערכים.')",
   "_t('הערכים מוערכים לפי מה שכתבת, ומתדייקים לפי מה שנרשם בפועל.')"],
  // 2: a small quiet button instead of the brown words
  ["         (e.dish?'<span class=\"mpw-stw\"><button class=\"mpw-st\" onclick=\"mpwEdit('+at+')\">'+esc(e.t)+'</button>'+\n" +
   "           '<button class=\"mpw-pb\" onclick=\"mpwPartsOpen('+_mpwDishes.length+')\">'+_t('לפרק למצרכים')+'</button></span>'\n" +
   "         :'<button class=\"mpw-st\" onclick=\"mpwEdit('+at+')\">'+esc(e.t)+'</button>')+\n",
   "         '<button class=\"mpw-st\" onclick=\"mpwEdit('+at+')\">'+esc(e.t)+'</button>'+\n" +
   "         (e.dish&&!have?'<button class=\"mpw-pbi'+(_mpwParts&&_mpwParts.k===e.dish.k?' on':'')+'\" onclick=\"mpwPartsOpen('+_mpwDishes.length+')\" aria-label=\"'+esc(_t('לפרק למצרכים'))+'\">'+\n" +
   "           '<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9 6h11M9 12h11M9 18h11\"/><circle cx=\"4.5\" cy=\"6\" r=\".6\"/><circle cx=\"4.5\" cy=\"12\" r=\".6\"/><circle cx=\"4.5\" cy=\"18\" r=\".6\"/></svg></button>':'')+\n"],
  // 3: the day's menu, folded until she opens it
  ["  return rows?'<div class=\"mpw-today\"><div class=\"mpw-thh\"><div class=\"mpw-th\">'+_t('מהתפריט שלך, להיום')+'</div>'+\n" +
   "    '<button onclick=\"_mpwFrom=\\'today\\';switchTab(\\'week\\')\">'+_t('לתפריט של השבוע')+' &rsaquo;</button></div>'+rows+'</div>':'';\n",
   "  if(!rows)return '';\n" +
   "  var open=false,n=(rows.match(/class=\"mpw-tr/g)||[]).length;try{open=localStorage.getItem('mpw_today_open')==='1';}catch(e){}   // i18n-exempt: a stored key\n" +
   "  return '<div class=\"mpw-today\"><button class=\"mpw-tt\" aria-expanded=\"'+open+'\" onclick=\"mpwTodayTog()\"><span class=\"mpw-th\">'+_t('מהתפריט שלך, להיום')+'</span>'+\n" +
   "    '<small>'+_t('{n} ארוחות',{n:n})+'</small><i aria-hidden=\"true\">&lsaquo;</i></button>'+\n" +
   "    (open?rows+'<button class=\"mpw-wk\" onclick=\"_mpwFrom=\\'today\\';switchTab(\\'week\\')\">'+_t('לתפריט של השבוע')+' &rsaquo;</button>':'')+'</div>';\n" +
   "}\n" +
   "function mpwTodayTog(){\n" +
   "  var open=false;try{open=localStorage.getItem('mpw_today_open')==='1';localStorage.setItem('mpw_today_open',open?'0':'1');}catch(e){}\n" +
   "  render();\n"],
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
