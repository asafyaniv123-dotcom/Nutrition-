/* mealprep-stars-products: meal prep wave 1c (13 Dec), on top of mealprep-values-shop.mjs. From the approved
 * comps design/mealprep/star-comp1.png and product-comp1.png (screens 12 and 11 of the review page).
 * Stars: the recipe box's heart becomes a star you can press on the card itself, lit amber when on; the
 * favourites button becomes "★ מועדפים | הכל | מוצרים" above the search.
 * Products: the third door lists her saved products (my_products), favourites first, each opening the
 * product sheet - a sunken frame and a shutter, the name, per-100 g values only for someone who tracks
 * (always kept), the package size, a star, save. A new photo is read by the coach the way a label photo in
 * the chat is: the values come from the label, never from a guess. The meal sheet's products row gains a
 * "+" that opens the same sheet and puts the new product straight into the meal.
 * Also: a product with no calories is not sent to the coach as "exact" (it would log 0 kcal), and the
 * week's estimate sent the products under the wrong name (my_products; the server reads products).
 * Run: node tools/patches/mealprep-stars-products.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const JS = String.raw`/* ── STARS AND SAVED PRODUCTS (meal prep 1c, 13 Dec) ──
   A star is pressed where it is seen, on the card; the products are the third
   door of the same box, and one sheet makes and edits a product. */
var _rbxProd=false,_mpp=null,_mppPic='',_mppBusy=false,_mppDel=false,_mppFrom='';
function rbxStarHTML(on,fn){
  return '<span class="rbx-star'+(on?' on':'')+'" role="button" tabindex="0" aria-pressed="'+!!on+'" aria-label="'+esc(_t('מועדפים'))+
    '" onclick="event.stopPropagation();'+fn+'" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();event.stopPropagation();'+fn+'}">'+RCP_I.star+'</span>';
}
function rbxStar(id){var r=rbxGet(id);if(!r)return;r.fav=!r.fav;rbxPut(r);rbxListRender();}
function rbxSegHTML(){
  var v=_rbxProd?'p':_rbxFav?'f':'a';
  function b(k,lab){return '<button role="tab" aria-selected="'+(v===k)+'" class="'+(v===k?'on':'')+'" onclick="rbxSeg(\''+k+'\')">'+lab+'</button>';}
  return '<div class="mpw-seg rbx-seg" role="tablist">'+b('f',RCP_I.star+'<span>'+_t('מועדפים')+'</span>')+b('a',_t('הכל'))+b('p',_t('מוצרים'))+'</div>';
}
function rbxSeg(k){_rbxFav=k==='f';_rbxProd=k==='p';_rbxCat='';rbxListRender();}
function mppStore(a){try{localStorage.setItem(MYPROD_KEY,JSON.stringify(a.slice(0,60)));}catch(e){}}
function mppNum(v){
  var s=String(v||'').replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-0x660;}).replace(/[۰-۹]/g,function(d){return d.charCodeAt(0)-0x6f0;}).replace(',','.');
  var x=parseFloat(s);return isFinite(x)&&x>=0?Math.round(x*10)/10:0;
}
function mppListRender(){
  var a=myProdLoad().slice().sort(function(x,y){return (y.fav?1:0)-(x.fav?1:0)||(y.used||0)-(x.used||0);}),tr=mpwTracks(),h='<div class="rcp rbx">',i,p,c,sub;
  h+='<div class="rbx-head"><div class="rcp-h">'+_t('קופסת המתכונים')+'</div><div class="rbx-n">'+_t('מוצרים ששמרת')+'</div></div>';
  h+=rbxSegHTML();
  if(!a.length)h+='<div class="rbx-none">'+_t('עוד אין כאן מוצרים. מוצר שמצלמים נשמר כאן.')+'</div>';
  else{h+='<div class="mpp-list">';
    for(i=0;i<a.length;i++){p=a[i];c=p.per_100g||{};sub=[];
      if(p.brand)sub.push(esc(p.brand));
      if(tr&&+c.kcal>0)sub.push(esc(_t('{n} קק"ל ל-{w}',{n:Math.round(c.kcal),w:fmtGrams(100)})));
      h+='<div class="mpp-row"><button class="mpp-open" onclick="mppOpen(\''+p.id+'\')"><span class="mpw-well">'+(p.photo?photoImg(p.photo,'alt=""'):'')+'</span>'+
         '<span class="mpp-t"><b>'+esc(p.name)+'</b>'+(sub.length?'<i>'+sub.join(' · ')+'</i>':'')+'</span></button>'+rbxStarHTML(p.fav,'mppStar(\''+p.id+'\')')+'</div>';}
    h+='</div>';}
  h+='<button class="rbx-fab" onclick="mppOpen()">'+RCP_I.plus+'<span>'+_t('מוצר חדש')+'</span></button></div>';
  var el=document.getElementById('content');el.innerHTML=h;hydratePhotos(el);
}
function mppStar(id){var a=myProdLoad(),i;for(i=0;i<a.length;i++)if(a[i].id===id)a[i].fav=!a[i].fav;mppStore(a);mppListRender();}
/* the sheet: from the products door, or from a meal ("+" in its products row) */
function mppOpen(id,from){
  var p=id?mpwProd(id):null;
  _mpp=p?JSON.parse(JSON.stringify(p)):{id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:'',per_100g:{kcal:0,protein:0,carbs:0,fat:0},package_g:0,isNew:1};
  _mppPic='';_mppBusy=false;_mppDel=false;_mppFrom=from||'';mppPaint();
}
function mppPaint(){
  var p=_mpp;if(!p)return;
  var tr=mpwTracks(),c=p.per_100g||{},h='';
  h+='<div class="mpw-sh-h"><b>'+_t('מוצר ששווה לזכור')+'</b><button class="rbx-x" onclick="mppClose()" aria-label="'+esc(_t('סגור'))+'">'+RCP_I.x+'</button></div>';
  h+='<p class="mpp-sub">'+_t('צילום אחד, כדי לקנות אותו שוב')+'</p>';
  h+='<button class="mpp-frame" onclick="mppShoot()" aria-label="'+esc(_t('צילום'))+'">'+(_mppPic?'<img src="'+_mppPic+'" alt="">':p.photo?photoImg(p.photo,'alt=""'):'')+'</button>';
  h+='<button class="mpp-shutter" onclick="mppShoot()" aria-label="'+esc(_t('צילום'))+'"></button>';
  h+='<input type="file" id="mpp-file" accept="image/*" capture="environment" hidden onchange="mppFile(this)">';
  h+='<div class="mpp-card"><label class="mpp-l"><span>'+_t('שם')+'</span><input id="mpp-name" type="text" value="'+esc(p.name||'')+'" oninput="_mpp.name=this.value"></label>';
  /* the values are kept for everyone - the coach logs a saved product with them -
     and shown only to someone who tracks */
  if(tr){
    h+='<div class="mpp-l"><span>'+_t('ערכים ל-{w}',{w:fmtGrams(100)})+'</span>'+(_mppBusy?'<i class="mpp-busy">'+_t('קוראת את התווית…')+'</i>':'')+'</div>';
    var v=function(k,lab){return '<label class="mpp-v"><input type="text" inputmode="decimal" id="mpp-'+k+'" value="'+(+c[k]>0?String(+c[k]):'')+
      '" oninput="_mpp.per_100g=_mpp.per_100g||{};_mpp.per_100g[\''+k+'\']=mppNum(this.value)"><span>'+lab+'</span></label>';};
    h+='<div class="mpp-vals">'+v('kcal',_t('קק"ל'))+v('protein',_t('חלבון'))+v('carbs',_t('פחמימה'))+v('fat',_t('שומן'))+'</div>';
    if((_mppPic||p.photo)&&!_mppBusy)h+='<button class="mpp-read" onclick="mppRead(1)">✦ '+_t('לקרוא מהתווית')+'</button>';
  }
  h+='<label class="mpp-l"><span>'+_t('גודל אריזה')+'</span><span class="mpp-pk"><input type="text" inputmode="decimal" id="mpp-pk" value="'+(+p.package_g>0?String(+p.package_g):'')+
     '" oninput="_mpp.package_g=mppNum(this.value)"><i>'+gramUnit()+'</i></span></label></div>';
  h+='<button class="mpp-fav'+(p.fav?' on':'')+'" aria-pressed="'+!!p.fav+'" onclick="_mpp.fav=!_mpp.fav;mppPaint()">'+RCP_I.star+'<span>'+(p.fav?_t('במועדפים'):_t('למועדפים'))+'</span></button>';
  h+='<button class="mpp-save" onclick="mppSave()">'+_t('שמור')+'</button>';
  if(!p.isNew)h+=_mppDel
    ?'<div class="rbx-del on"><span>'+_t('למחוק את המוצר?')+'</span><button class="rcp-btn danger" onclick="mppDelete()">'+_t('כן, למחוק')+'</button>'+
     '<button class="rcp-btn ghost" onclick="_mppDel=false;mppPaint()">'+_t('ביטול')+'</button></div>'
    :'<div class="rbx-del"><button class="rcp-btn ghost danger" onclick="_mppDel=true;mppPaint()">'+rbxIco('trash',_t('מחיקה'))+'</button></div>';
  var ov=document.getElementById('mpp-ov'),sc=0;
  if(!ov){ov=document.createElement('div');ov.id='mpp-ov';ov.className='rbx-ov mpw-ov';
    ov.onclick=function(e){if(e.target===ov)mppClose();};
    ov.innerHTML='<div class="rbx-sh" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(ov);document.body.style.overflow='hidden';}
  else sc=ov.firstChild.scrollTop;
  ov.firstChild.innerHTML=h;hydratePhotos(ov);ov.firstChild.scrollTop=sc;
}
function mppClose(){
  var ov=document.getElementById('mpp-ov');if(ov)ov.remove();
  if(!document.getElementById('mpw-ov'))document.body.style.overflow='';
  _mpp=null;
}
function mppShoot(){var f=document.getElementById('mpp-file');if(f)f.click();}
function mppFile(inp){
  var f=inp.files&&inp.files[0];if(!f)return;
  picShrink(f,function(d){if(!d||!_mpp)return;_mppPic=d;mppPaint();mppRead(0);});
}
/* the photo goes to the coach as if 100 g of it were eaten: the label's own
   columns come back (per 100 g, or the package column and its weight) and only
   those are used - no label, no numbers. Pressed by hand, a miss says so. */
function mppRead(manual){
  var p=_mpp;if(!p||_mppBusy)return;
  if(!SYNC_SERVER){if(manual)showToast(_t('הצילום דורש חיבור לשרת.'));return;}
  var src=_mppPic?Promise.resolve(_mppPic):p.photo?photoGet(p.photo):Promise.resolve('');
  _mppBusy=true;mppPaint();
  function miss(){if(_mpp!==p)return;_mppBusy=false;mppPaint();if(manual)showToast(_t('לא הצלחתי לקרוא את התווית. אפשר לכתוב את הערכים ביד.'));}
  src.then(function(d){
    if(!d)throw 0;
    return fetch(SYNC_SERVER+'/coach'+meterQ(),{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({day:todayStr(),lang:appLang(),units:APP_UNITS,gender:appGender()||'',
        targets:{kcal:TARGETS.kcal,p:TARGETS.p,c:TARGETS.c,f:TARGETS.f},logged:[],history:[],weights:[],
        images:[{mime:'image/jpeg',data:String(d).split(',')[1]||''}],
        message:'אכלתי 100 גרם מהמוצר שבתמונה',uid:installId()})});   // i18n-exempt: an instruction to the server
  }).then(function(x){return x.json();}).then(function(j){
    if(_mpp!==p)return;
    var it=j&&Array.isArray(j.items)?j.items[0]:null,L=it&&it.label,c=L&&L.per_100g,pk=L?+L.package_weight_g||0:0,m;
    if(L&&(!c||!(+c.kcal>0))&&L.per_package&&+L.per_package.kcal>0&&pk){m=100/pk;
      c={kcal:L.per_package.kcal*m,protein:(+L.per_package.protein||0)*m,carbs:(+L.per_package.carbs||0)*m,fat:(+L.per_package.fat||0)*m};}
    if(it&&it.name&&!String(p.name||'').trim())p.name=String(it.name).slice(0,80);
    if(it&&it.brand&&!p.brand)p.brand=String(it.brand).slice(0,40);
    if(c&&+c.kcal>0){
      p.per_100g={kcal:Math.round(+c.kcal),protein:mpwR1(+c.protein||0),carbs:mpwR1(+c.carbs||0),fat:mpwR1(+c.fat||0)};
      if(pk)p.package_g=pk;if(L&&+L.unit_weight_g>0)p.unit_g=+L.unit_weight_g;
      _mppBusy=false;mppPaint();
    } else miss();
  }).catch(miss);
}
function mppSave(){
  var p=_mpp;if(!p)return;
  var nm=String(p.name||'').trim();
  if(!nm){var el=document.getElementById('mpp-name');if(el)el.focus();showToast(_t('חסר שם למוצר'));return;}
  p.name=nm.slice(0,80);
  var isNew=!!p.isNew,from=_mppFrom;
  function fin(){
    delete p.isNew;p.used=Date.now();
    var a=myProdLoad().filter(function(x){return x.id!==p.id;});a.unshift(p);mppStore(a);mppClose();
    if(from==='mpw'){if(isNew)mpwPick('p',p.id);else mpwSheet();}
    else if(curTab==='recipes'&&_rbxProd)mppListRender();
  }
  if(_mppPic)photoPut(_mppPic).then(function(k){if(k){if(p.photo)photoDel(p.photo);p.photo=k;}fin();});
  else fin();
}
function mppDelete(){
  var p=_mpp;if(!p)return;var from=_mppFrom;
  mppStore(myProdLoad().filter(function(x){return x.id!==p.id;}));if(p.photo)photoDel(p.photo);mppClose();
  if(from==='mpw')mpwSheet();else if(curTab==='recipes'&&_rbxProd)mppListRender();
}

/* ── ONE RECIPE: a sheet from the bottom on a phone, a window on a wide screen ── */
`;

const CSS = `/* stars in the recipe box, and the product you photograph (13 Dec, star-comp1 and product-comp1) */
.rbx-seg{margin:0 0 14px}
.rbx-seg button{display:inline-flex;align-items:center;justify-content:center;gap:6px}
.rbx-seg svg{width:15px;height:15px;fill:currentColor;stroke:none}
.rbx-star{position:absolute;top:10px;inset-inline-end:10px;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;cursor:pointer;
  color:var(--nu-muted);background:rgba(233,231,227,.82)}
.rbx-star svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linejoin:round;opacity:.6}
.rbx-star.on svg{fill:#f5b53d;stroke:#d48d16;opacity:1;filter:drop-shadow(0 0 5px rgba(240,169,46,.65))}
.mpp-sub{margin:-8px 2px 16px;font-size:14px;color:var(--nu-muted)}
.mpp-frame{display:block;width:min(64vw,240px);aspect-ratio:1;margin:0 auto;border:none;border-radius:34px;padding:0;overflow:hidden;cursor:pointer;background:var(--nu-ground);
  box-shadow:inset 5px 6px 14px var(--nu-shade),inset -5px -5px 12px var(--nu-lit),0 10px 16px -10px rgba(240,169,46,.8)}
.mpp-frame>img{width:100%!important;height:100%!important;object-fit:cover}
.mpp-shutter{display:block;width:58px;height:58px;margin:14px auto 18px;border:none;border-radius:50%;cursor:pointer;background:var(--nu-ground);
  box-shadow:-4px -4px 9px var(--nu-lit),5px 6px 13px var(--nu-shade)}
.mpp-shutter:active{box-shadow:inset 2px 3px 6px var(--nu-shade),inset -2px -2px 5px var(--nu-lit)}
.mpp-card{border-radius:24px;padding:16px;margin:0 0 12px;background:var(--nu-ground);box-shadow:-4px -4px 10px var(--nu-lit),5px 6px 14px var(--nu-shade-soft)}
.mpp-l{display:flex;flex-direction:column;gap:8px;margin:0 0 14px;font-size:13.5px;font-weight:700;color:var(--nu-muted)}
.mpp-card>.mpp-l:last-child{margin-bottom:0}
.mpp-card input{width:100%;box-sizing:border-box;border:none;border-radius:999px;padding:12px 16px;font-family:inherit;font-size:16px;font-weight:700;color:var(--nu-ink);
  background:var(--nu-ground);box-shadow:inset 2px 3px 7px var(--nu-shade-soft),inset -2px -2px 6px var(--nu-lit)}
.mpp-busy{font-style:normal;font-weight:600;color:#7d5a14}
.mpp-vals{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:-6px 0 12px}
.mpp-v{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;font-size:11.5px;font-weight:700;color:var(--nu-muted);text-align:center}
.mpp-card .mpp-v input{text-align:center;padding:10px 4px}
.mpp-read{display:block;margin:0 0 14px;border:none;background:none;padding:4px 2px;cursor:pointer;font-family:inherit;font-size:14px;font-weight:800;color:#7d5a14}
.mpp-pk{display:flex;align-items:center;gap:8px}
.mpp-card .mpp-pk input{max-width:140px}
.mpp-pk i{font-style:normal;font-weight:800;color:var(--nu-ink)}
.mpp-fav{display:flex;align-items:center;justify-content:center;gap:6px;margin:0 auto 12px;border:none;background:none;padding:8px 12px;cursor:pointer;
  font-family:inherit;font-size:14.5px;font-weight:700;color:var(--nu-muted)}
.mpp-fav svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round}
.mpp-fav.on{color:var(--nu-ink)}
.mpp-fav.on svg{fill:#f5b53d;stroke:#d48d16;filter:drop-shadow(0 0 4px rgba(240,169,46,.6))}
.mpp-save{position:relative;display:block;width:100%;border:none;border-radius:999px;padding:16px;margin:0 0 10px;cursor:pointer;font-family:inherit;font-size:17px;font-weight:800;
  color:var(--nu-ink);background:var(--nu-ground);box-shadow:-4px -4px 10px var(--nu-lit),5px 6px 14px var(--nu-shade-soft)}
.mpp-save::after{content:"";position:absolute;inset-inline:26%;bottom:-5px;height:2px;border-radius:2px;background:#f0a92e;box-shadow:0 0 10px 2px rgba(240,169,46,.5)}
.mpp-list{display:flex;flex-direction:column;border-radius:24px;padding:4px 14px;background:var(--nu-ground);box-shadow:-4px -4px 10px var(--nu-lit),5px 6px 14px var(--nu-shade-soft)}
.mpp-row{display:flex;align-items:center;gap:8px;border-bottom:1px solid rgba(176,168,156,.25)}
.mpp-row:last-child{border-bottom:none}
.mpp-open{flex:1;min-width:0;display:flex;align-items:center;gap:14px;border:none;background:none;padding:12px 0;cursor:pointer;font-family:inherit;text-align:start;color:var(--nu-ink)}
.mpp-open .mpw-well{flex:none;width:58px;height:58px}
.mpp-t{display:flex;flex-direction:column;gap:3px;min-width:0}
.mpp-t b{font-size:16px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mpp-t i{font-style:normal;font-size:12.5px;font-weight:600;color:var(--nu-muted)}
.mpp-row .rbx-star{position:static;flex:none;background:none}
.mpw-addp .mpw-well svg{width:24px;height:24px;fill:none;stroke:var(--nu-muted,#6d675e);stroke-width:1.8;stroke-linecap:round}
`;

const PAIRS = [
  // the icon
  [String.raw`  heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
`, String.raw`  heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8Z"/></svg>',
`],
  // the products door
  ["function rbxListRender(){\n  var all=rbxAll()",
   "function rbxListRender(){\n  if(_rbxProd)return mppListRender();\n  var all=rbxAll()"],
  // the segment above the search, which loses its favourites button
  [String.raw`  h+='<div class="rbx-find"><label class="rbx-search">'+RCP_I.search+`,
   String.raw`  h+=rbxSegHTML();
  h+='<div class="rbx-find"><label class="rbx-search">'+RCP_I.search+`],
  [String.raw` oninput="rbxSearch(this.value)"></label>'+
     '<button class="rbx-favb'+(_rbxFav?' on':'')+'" onclick="_rbxFav=!_rbxFav;rbxListRender()" aria-pressed="'+_rbxFav+'">'+RCP_I.heart+'<span>'+_t('מועדפים')+'</span></button></div>';`,
   String.raw` oninput="rbxSearch(this.value)"></label></div>';`],
  // the star on the card, pressed where it is seen
  [String.raw`      (r.fav?'<span class="rbx-heart" aria-label="'+esc(_t('מועדפים'))+'">'+RCP_I.heart+'</span>':'')+`,
   String.raw`      (r.sample?'':rbxStarHTML(r.fav,'rbxStar(\''+r.id+'\')'))+`],
  [String.raw`onclick="rbxFavToggle()" aria-pressed="'+!!r.fav+'">'+RCP_I.heart+`,
   String.raw`onclick="rbxFavToggle()" aria-pressed="'+!!r.fav+'">'+RCP_I.star+`],
  ["\n/* ── ONE RECIPE: a sheet from the bottom on a phone, a window on a wide screen ── */\n",
   "\n" + JS],
  // the meal sheet: favourite products first, and a "+" that makes one
  [String.raw`  var prods=myProdLoad().slice(0,6);
  if(prods.length){h+='<div class="mpw-lab">'+_t('מוצרים ששמרת')+'</div><div class="mpw-plates">';`,
   String.raw`  var prods=myProdLoad().slice().sort(function(x,y){return (y.fav?1:0)-(x.fav?1:0);}).slice(0,5);
  {h+='<div class="mpw-lab">'+_t('מוצרים ששמרת')+'</div><div class="mpw-plates">';`],
  [String.raw`         '<span class="mpw-well">'+(p.photo?photoImg(p.photo,'alt=""'):'')+'</span><b>'+esc(p.name)+'</b></button>';}
    h+='</div>';}`,
   String.raw`         '<span class="mpw-well">'+(p.photo?photoImg(p.photo,'alt=""'):'')+'</span><b>'+esc(p.name)+'</b></button>';}
    h+='<button class="mpw-prod mpw-addp" onclick="mppOpen(\'\',\'mpw\')"><span class="mpw-well">'+RCP_I.plus+'</span><b>'+_t('מוצר חדש')+'</b></button>';
    h+='</div>';}`],
  // a product with no calories is not "exact figures" to the coach
  ["  return myProdLoad().slice(0,60).map(function(x){",
   "  return myProdLoad().filter(function(x){return x.per_100g&&+x.per_100g.kcal>0;}).slice(0,60).map(function(x){"],
  // the server reads products, not my_products
  ["logged:[],history:[],weights:[],my_products:myProdForCoach(),",
   "logged:[],history:[],weights:[],products:myProdForCoach(),"],
  // the star lights amber, like every other light in the app
  [".rbx-act.on svg{stroke:#c45a3c;fill:rgba(224,138,114,.35)}\n",
   ".rbx-act.on svg{stroke:#d48d16;fill:#f5b53d;filter:drop-shadow(0 0 4px rgba(240,169,46,.55))}\n" + CSS],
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
