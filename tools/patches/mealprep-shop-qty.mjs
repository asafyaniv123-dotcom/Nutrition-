/* mealprep-shop-qty: the shopping list, after Asaf on the phone (13 Dec, IMG_6258): "אין איך להמשיך מכאן
 * הלאה וגם אין איך להוסיף כמויות". On top of mealprep-values-shop.mjs.
 * Quantities: every item carries its quantity on the reading side's far end - a quiet "+ כמות" when it has
 * none - and a tap on the item or its quantity opens it in place: the name and the quantity, saved per item
 * (shop.edit, keyed like got/have, so it survives a re-render and goes into the shared text). Adding an item
 * asks for both. A swipe that marks "at home" does not also open the editor.
 * A recipe line that already starts with its quantity ("200 גרם חזה עוף") gets no "+ כמות"; a tap on it still edits it.
 * Onward: "סיימתי" at the end of the list closes the week and lands on יומי, where today's planned meals wait,
 * and the planning-day invitation stops asking for that day.
 * Run: node tools/patches/mealprep-shop-qty.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const JS = String.raw`/* a quantity, or a better name, for one item - in place, under its row */
var _mpwEd=-1,_mpwSwipeT=0;
function mpwEdHTML(e){
  return '<div class="mpw-write mpw-ed"><input id="mpw-ed-t" type="text" value="'+esc(e.t)+'" aria-label="'+esc(_t('שם הפריט'))+'">'+
    '<input id="mpw-ed-q" class="mpw-qin" type="text" value="'+esc(e.q||'')+'" placeholder="'+esc(_t('כמות'))+'" enterkeyhint="done" onkeydown="if(event.key===\'Enter\')mpwEdSave()">'+
    '<button onclick="mpwEdSave()">'+_t('שמור')+'</button></div>';
}
function mpwEdit(i){
  if(Date.now()-_mpwSwipeT<500)return;
  _mpwEd=_mpwEd===i?-1:i;_mpwAdd=false;mpwShopRender();
  var x=document.getElementById('mpw-ed-q');if(x)x.focus();
}
function mpwEdSave(){
  var e=_mpwShop[_mpwEd];
  if(e){var t=((document.getElementById('mpw-ed-t')||{}).value||'').trim(),q=((document.getElementById('mpw-ed-q')||{}).value||'').trim();
    var o=mpwLoad(),s=mpwShopState(o);s.edit[e.k]={t:(t||e.t).slice(0,80),q:q.slice(0,40)};mpwSave(o);}
  _mpwEd=-1;mpwShopRender();
}
/* the end of the planning: back to the day, where today's planned meals are */
function mpwShopDone(){
  _mpwView='week';_mpwEd=-1;_mpwAdd=false;
  var o=mpwLoad();o.skip=todayStr();mpwSave(o);   // she planned: the day stops asking
  switchTab('today');window.scrollTo(0,0);
  showToast(_t('השבוע מוכן. התפריט של היום מחכה כאן.'));
}
function mpwMark(i,field){`;

const CSS = `/* a quantity on every item, editable in place; the list ends with "done" (13 Dec, after the phone) */
html body.mod-nutrition button.mpw-st{border:none;background:none;padding:0;cursor:pointer;font-family:inherit;text-align:start}
html body.mod-nutrition button.mpw-q{border:none;background:none;padding:8px 2px;cursor:pointer;font-family:inherit;max-width:42%;overflow-wrap:anywhere;text-align:end}
html body.mod-nutrition button.mpw-q.add{font-weight:700;color:#7d5a14}
html body.mod-nutrition .mpw-ed{margin:2px 0 10px}
html body.mod-nutrition .mpw-ed input,html body.mod-nutrition .mpw-write .mpw-qin{padding:12px 12px;font-size:15px}
html body.mod-nutrition .mpw-write .mpw-qin{flex:0 0 32%;min-width:0}
html body.mod-nutrition .mpw-shop-done{margin-top:18px}
`;

const PAIRS = [
  ["    return {k:'r'+k,t:e.t!==undefined?e.t:nfmt(mpwBuy(e.q))+' '+e.rest,q:''};})});\n",
   "    return {k:'r'+k,t:e.t!==undefined?e.t:nfmt(mpwBuy(e.q))+' '+e.rest,q:'',has:e.t===undefined};})});\n"],
  ["  s.got=s.got||{};s.have=s.have||{};s.extra=s.extra||[];\n",
   "  s.got=s.got||{};s.have=s.have||{};s.extra=s.extra||[];s.edit=s.edit||{};\n"],
  // what she changed wins, here and in the shared text
  ["  if(own.length)G.push({h:_t('מה שכתבת'),it:own});\n  return G;\n",
   "  if(own.length)G.push({h:_t('מה שכתבת'),it:own});\n" +
   "  var ed=mpwShopState(o).edit;\n" +
   "  G.forEach(function(g){g.it.forEach(function(e){var x=ed[e.k];if(x){if(x.t)e.t=x.t;e.q=x.q||'';}});});\n  return G;\n"],
  [String.raw`         '<span class="mpw-st">'+esc(e.t)+'</span>'+
         (have?'<span class="mpw-have">'+_t('יש בבית')+'</span>':(e.q?'<span class="mpw-q">'+esc(e.q)+'</span>':''))+'</div>';}`,
   String.raw`         '<button class="mpw-st" onclick="mpwEdit('+at+')">'+esc(e.t)+'</button>'+
         (have?'<span class="mpw-have">'+_t('יש בבית')+'</span>':
          '<button class="mpw-q'+(e.q||e.has?'':' add')+'" onclick="mpwEdit('+at+')">'+(e.q?esc(e.q):e.has?'':'+ '+_t('כמות'))+'</button>')+'</div>'+
         (_mpwEd===at?mpwEdHTML(e):'');}`],
  [String.raw`  if(_mpwAdd)h+='<div class="mpw-write"><input id="mpw-add" type="text" enterkeyhint="done" placeholder="'+esc(_t('שם הפריט'))+
     '" onkeydown="if(event.key===\'Enter\')mpwAddItem()"><button onclick="mpwAddItem()">'+_t('שמור')+'</button></div>';`,
   String.raw`  if(_mpwAdd)h+='<div class="mpw-write"><input id="mpw-add" type="text" enterkeyhint="next" placeholder="'+esc(_t('שם הפריט'))+
     '" onkeydown="if(event.key===\'Enter\'){var q=document.getElementById(\'mpw-addq\');if(q)q.focus();}">'+
     '<input id="mpw-addq" class="mpw-qin" type="text" enterkeyhint="done" placeholder="'+esc(_t('כמות'))+
     '" onkeydown="if(event.key===\'Enter\')mpwAddItem()"><button onclick="mpwAddItem()">'+_t('שמור')+'</button></div>';`],
  [String.raw`     '<button onclick="_mpwAdd=true;mpwShopRender();var x=document.getElementById(\'mpw-add\');if(x)x.focus()">'+_t('להוסיף פריט')+'</button></div></div>';`,
   String.raw`     '<button onclick="_mpwAdd=true;_mpwEd=-1;mpwShopRender();var x=document.getElementById(\'mpw-add\');if(x)x.focus()">'+_t('להוסיף פריט')+'</button></div>'+
     '<button class="mpw-done mpw-shop-done" onclick="mpwShopDone()">'+_t('סיימתי')+'</button></div>';`],
  ["    row.addEventListener('pointerup',function(ev){if(x0!==null&&Math.abs(ev.clientX-x0)>45)mpwHave(+row.getAttribute('data-i'));x0=null;});\n",
   "    row.addEventListener('pointerup',function(ev){if(x0!==null&&Math.abs(ev.clientX-x0)>45){_mpwSwipeT=Date.now();mpwHave(+row.getAttribute('data-i'));}x0=null;});\n"],
  ["function mpwMark(i,field){", JS],
  // a new item, with its quantity
  ["  if(v){var o=mpwLoad();mpwShopState(o).extra.push(v.slice(0,80));mpwSave(o);}\n",
   "  var qe=document.getElementById('mpw-addq'),q=qe?qe.value.trim():'';\n" +
   "  if(v){var o=mpwLoad(),s=mpwShopState(o);v=v.slice(0,80);s.extra.push(v);\n" +
   "    if(q)s.edit['e:'+(s.extra.length-1)+':'+v]={t:v,q:q.slice(0,40)};mpwSave(o);}\n"],
  ["html body.mod-nutrition .mpw-have{flex:none;font-size:13.5px;font-weight:800;color:#7d5a14}\n",
   "html body.mod-nutrition .mpw-have{flex:none;font-size:13.5px;font-weight:800;color:#7d5a14}\n" + CSS],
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
