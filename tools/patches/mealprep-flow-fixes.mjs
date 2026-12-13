/* mealprep-flow-fixes: Asaf on the phone, 13 Dec (IMG_6268-6270). On top of mealprep-flow-start.mjs.
 * 1 "כשאני לוחץ חזרה ... רוצה להוסיף או להוריד ימים, הוא לא נותן לי לחזור אחורה" - "חזרה" on the spread week
 *   left planning altogether. It now steps back into the steps, every answer kept (the last meal's question;
 *   "חזרה" again walks back to the days). Leaving is the tabs, or "סיימתי" at the end.
 * 2 a reset that does not walk the door again: the DEV panel gets START FRESH - every area emptied, the
 *   door, name, language, gender, chosen areas and sign-in kept. Dev only; the real data is never touched.
 * 3 "כשמחליפים שעה זה פשוט נופל עליה ומוציא את זה" - iOS fires change on every turn of the time wheel, the
 *   screen redrew under it and the picker closed. The time is taken when the picker closes (blur).
 * 4 "שקשוקה זה לא מוצר שאפשר לקחת מהסופר" - a dish written in her own words can be broken into what it needs:
 *   "לפרק למצרכים" under it on the shopping list; the list then shows those items under "בשביל שקשוקה",
 *   and the dish remembers them every week after. Emptied, it is one item again.
 * Run: node tools/patches/mealprep-flow-fixes.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const JS = String.raw`/* a dish in her own words, broken into what it needs - kept by the dish's name */
var _mpwDishes=[],_mpwParts=null;
function mpwPartsOpen(i){
  if(Date.now()-_mpwSwipeT<500)return;
  var d=_mpwDishes[i];if(!d)return;
  _mpwParts=_mpwParts&&_mpwParts.k===d.k?null:d;_mpwEd=-1;_mpwAdd=false;mpwShopRender();
  var x=document.getElementById('mpw-pe');if(x)x.focus();
}
function mpwPartsHTML(d){
  var o=mpwLoad(),a=(o.parts||{})[d.k]||[];
  return '<div class="mpw-pel">'+esc(_t('המצרכים בשביל {x}:',{x:d.t}))+'</div><div class="mpw-write mpw-ed"><input id="mpw-pe" type="text" enterkeyhint="done" value="'+
    esc(a.join(', '))+'" placeholder="'+esc(_t('למשל: ביצים, עגבניות, בצל'))+'" onkeydown="if(event.key===\'Enter\')mpwPartsSave()">'+
    '<button onclick="mpwPartsSave()">'+_t('שמור')+'</button></div>';
}
function mpwPartsSave(){
  var d=_mpwParts,el=document.getElementById('mpw-pe');if(!d||!el)return;
  var a=el.value.split(/[,،、，;\n]/).map(function(x){return x.trim().slice(0,60);}).filter(Boolean).slice(0,20);
  var o=mpwLoad();o.parts=o.parts||{};if(a.length)o.parts[d.k]=a;else delete o.parts[d.k];mpwSave(o);
  _mpwParts=null;mpwShopRender();
}
`;

const CSS = String.raw`/* a dish broken into what it needs (13 Dec, after the phone) */
html body.mod-nutrition .mpw-stw{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:1px}
html body.mod-nutrition .mpw-pb{border:none;background:none;padding:2px 0 4px;cursor:pointer;font-family:inherit;font-size:12.5px;font-weight:700;color:#7d5a14}
html body.mod-nutrition .mpw-gl .mpw-pb{margin-inline-start:10px}
html body.mod-nutrition .mpw-pel{font-size:13.5px;font-weight:700;color:var(--nu-muted);margin:8px 2px 6px}
`;

const PAIRS = [
  // 1: back from the spread week goes back into the steps
  ["  h+='<div class=\"mpw\"><button class=\"mpw-back\" onclick=\"mpwExit()\">&lsaquo; '+_t('חזרה')+'</button>';\n  h+='<div class=\"mpw-h1\">'+_t('השבוע שלך')+'</div>",
   "  h+='<div class=\"mpw\"><button class=\"mpw-back\" onclick=\"mpwWizResume()\">&lsaquo; '+_t('חזרה')+'</button>';\n  h+='<div class=\"mpw-h1\">'+_t('השבוע שלך')+'</div>"],
  ["function mpwWizSet(fn){",
   "/* back from the spread week: into the steps, at the last question, every answer kept */\n" +
   "function mpwWizResume(){mpwWizStart();var o=mpwLoad(),w=o.wiz;if(w&&w.days.length&&w.meals.length&&w.track!=null){w.step='meal';w.q=mpwWizMeals(w).length-1;mpwSave(o);renderWeekPlan();}}\n" +
   "function mpwWizSet(fn){"],
  // 3: the time is taken when the wheel closes, not on every turn of it
  [`'<input type="time" value="'+esc(at)+'" onchange="mpwWizTime(\\''+s+'\\',this.value)"></label></div>';`,
   `'<input type="time" value="'+esc(at)+'" onblur="mpwWizTime(\\''+s+'\\',this.value)"></label></div>';`],
  ["function mpwWizTime(s,v){if(/^\\d\\d?:\\d\\d$/.test(v))mpwWizSet(function(w){w.at[s]=v;});}",
   "function mpwWizTime(s,v){var o=mpwLoad();if(!o.wiz||!/^\\d\\d?:\\d\\d$/.test(v)||o.wiz.at[s]===v)return;mpwWizSet(function(w){w.at[s]=v;});}"],
  // 4: a dish broken into parts
  ["  var own=xo.map(function(k){return {k:'x:'+k.toLowerCase(),t:k,q:xc[k]>1?'×'+nfmt(xc[k]):''};});\n",
   "  var own=[],G2=[],parts=o.parts||{};\n" +
   "  xo.forEach(function(k){var lk=k.toLowerCase(),d={k:lk,t:k};\n" +
   "    if(parts[lk]&&parts[lk].length)G2.push({h:esc(_t('בשביל {x}',{x:k})),dish:d,it:parts[lk].map(function(p){return {k:'d:'+lk+':'+p.toLowerCase(),t:p,q:''};})});\n" +
   "    else own.push({k:'x:'+lk,t:k,q:xc[k]>1?'×'+nfmt(xc[k]):'',dish:d});});\n"],
  ["  if(own.length)G.push({h:_t('מה שכתבת'),it:own});\n",
   "  if(own.length)G.push({h:_t('מה שכתבת'),it:own});\n  G=G.concat(G2);\n"],
  ["  mpwSave(o);_mpwShop=[];\n",
   "  mpwSave(o);_mpwShop=[];_mpwDishes=[];\n"],
  ["    h+='<div class=\"mpw-gl\">'+G[i].h+'</div>';\n",
   "    if(G[i].dish){var di=_mpwDishes.length;_mpwDishes.push(G[i].dish);\n" +
   "      h+='<div class=\"mpw-gl\">'+G[i].h+'<button class=\"mpw-pb\" onclick=\"mpwPartsOpen('+di+')\">'+_t('לערוך')+'</button></div>'+\n" +
   "         (_mpwParts&&_mpwParts.k===G[i].dish.k?mpwPartsHTML(G[i].dish):'');}\n" +
   "    else h+='<div class=\"mpw-gl\">'+G[i].h+'</div>';\n"],
  ["         '<button class=\"mpw-st\" onclick=\"mpwEdit('+at+')\">'+esc(e.t)+'</button>'+\n",
   "         (e.dish?'<span class=\"mpw-stw\"><button class=\"mpw-st\" onclick=\"mpwEdit('+at+')\">'+esc(e.t)+'</button>'+\n" +
   "           '<button class=\"mpw-pb\" onclick=\"mpwPartsOpen('+_mpwDishes.length+')\">'+_t('לפרק למצרכים')+'</button></span>'\n" +
   "         :'<button class=\"mpw-st\" onclick=\"mpwEdit('+at+')\">'+esc(e.t)+'</button>')+\n"],
  ["         (_mpwEd===at?mpwEdHTML(e):'');}\n",
   "         (_mpwEd===at?mpwEdHTML(e):'')+(e.dish&&_mpwParts&&_mpwParts.k===e.dish.k?mpwPartsHTML(e.dish):'');\n" +
   "      if(e.dish)_mpwDishes.push(e.dish);}\n"],
  ["  _mpwEd=_mpwEd===i?-1:i;_mpwAdd=false;mpwShopRender();\n",
   "  _mpwEd=_mpwEd===i?-1:i;_mpwAdd=false;_mpwParts=null;mpwShopRender();\n"],
  ["/* a quantity, or a better name, for one item - in place, under its row */\n",
   JS + "/* a quantity, or a better name, for one item - in place, under its row */\n"],
  ["html body.mod-nutrition .mpw-shop-done{margin-top:18px}\n",
   "html body.mod-nutrition .mpw-shop-done{margin-top:18px}\n" + CSS],
  // 2: START FRESH in the DEV panel
  ["      panel.appendChild(mkBtn('WRITE A DEMO WEEK',",
   "      /* every area from zero, without the door: what makes her HER stays */\n" +
   "      panel.appendChild(mkBtn('START FRESH (KEEP THE DOOR)',function(x){\n" +
   "        if(!confirm('Empty every area in dev? The door, name, language and sign-in stay.'))return;\n" +
   "        x.textContent='…';window.__devFresh();\n" +
   "      }));\n" +
   "      panel.appendChild(mkBtn('WRITE A DEMO WEEK',"],
  ["  window.__devReseed=function(){\n",
   "  window.__devFresh=function(){\n" +
   "    var keep=/^(app_onboarded|app_came_for|first_run_v2|home_tour_done|app_lang|app_gender|greet_name|home_areas|home_layout|install_id)$|^bk_|auth|sign|backup|sess|acct/;\n" +
   "    devKeys().forEach(function(k){if(!keep.test(k))raw.removeItem(P+k);});\n" +
   "    location.reload();\n" +
   "  };\n" +
   "  window.__devReseed=function(){\n"],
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
